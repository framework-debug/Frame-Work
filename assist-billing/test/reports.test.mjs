import test from 'node:test'
import assert from 'node:assert/strict'
import { WhopClient } from '@whop/sdk'
import { reports, getReport } from '../src/reports.server.ts'
import { account } from '../src/whop.server.ts'
import { products, assist } from '../src/catalog.server.ts'

const url = 'https://example.invalid/api/reports'
const origin = 'https://www.frameworks.sbs'
const authorized = {origin, authorization:'Bearer simulated'}
const read = (headers = authorized, method='GET') => new Request(url,{headers,method})

test('access fails closed without verified admin authorization, including upstream errors', async () => {
  let connections = 0
  const connect = () => { connections++ }
  const allow = async () => Response.json({orders:[]})
  assert.equal((await reports(read({origin}),connect,allow)).status,401)
  assert.equal((await reports(read({...authorized,origin:'https://example.invalid'}),connect,allow)).status,403)
  assert.equal((await reports(read(authorized,'POST'),connect,allow)).status,405)
  const options=await reports(read({origin},'OPTIONS'),connect,allow)
  assert.equal(options.status,204)
  assert.equal(options.headers.get('access-control-allow-origin'),origin)
  for (const [status,expected] of [[401,401],[403,401],[500,503],[200,503]]) {
    const response=await reports(read(),connect,async () => Response.json({}, {status}))
    assert.equal(response.status,expected)
    assert.match(response.headers.get('cache-control'),/no-store/)
  }
  assert.equal(connections,0)
})

const payment = {
  id:'pay_one', status:'paid', substatus:'succeeded', account_id:account,
  product_id:products[0].id, variant_id:products[0].variant, paid_at:'2026-11-01T12:00:00Z',
  customer_email:'buyer@example.test', total:{currency:'usd',amount:'10.99'},
  payment_method_id:'hidden', billing_address:'hidden', phone_number:'hidden', metadata:{private:'hidden'},
}
const membership = {
  id:'mem_one',member_id:'mber_one',user_id:'user_one',account:{id:account},
  product_id:assist[2].id,variant_id:assist[2].variant,renewal_price:{amount:'59.99',currency:'usd'},
  status:'active',current_period_end:'2027-01-01T00:00:00Z',created_at:'2026-12-25T00:00:00Z',
  license_key:'hidden', manage_url:'hidden',
}
test('authenticated reports paginate, deduplicate, ignore refunded units, redact records and separate Assist', async () => {
  const client = new WhopClient({token:'simulation',baseUrl:'https://example.invalid', fetch: async (input,init) => {
    const req = new Request(input,init)
    assert.equal(req.method,'GET')
    const { pathname,searchParams } = new URL(req.url)
    assert.equal(searchParams.get('account_id'),account)
    assert.equal(req.headers.get('authorization'),'Bearer simulation')
    const page=(data,next=false)=>Response.json({data,page_info:{has_next_page:next,end_cursor:next?'two':null}})
    if(pathname==='/payments') {
      if(!searchParams.has('after'))return page([payment,{...payment,id:'pay_auto',substatus:'auto_refunded'}],true)
      assert.equal(searchParams.get('after'),'two')
      return page([payment,{...payment,id:'pay_wrong',account_id:'another'}, {...payment,id:'pay_free',total:{amount:'0.00',currency:'usd'}},
        {...payment,id:'pay_multi',line_items:[{quantity:3,refunded_quantity:1,product_id:products[0].id},{quantity:1,product_id:products[1].id}]},
        {...payment,id:'pay_assist',variant_id:membership.variant_id,product_id:membership.product_id},
        {...payment,id:'pay_returned',refunded_amount:payment.total},
      ])
    }
    if(pathname==='/memberships') return page([membership,{...membership,id:'mem_other',product_id:products[0].id},
      {...membership,id:'mem_end',cancel_at_period_end:true}, {...membership,id:'mem_pause',most_recent_action:'paused_at'},
      {...membership,id:'mem_late',status:'past_due'}])
    assert.equal(pathname,'/members')
    return page([{account_id:account,email:'member@example.test',id:membership.member_id,user:{username:'example'}}])
  }})
  const result=await reports(read(),()=>client,async (endpoint,options)=>{
    assert.equal(new URL(endpoint).hostname, 'ynfjdxfvhxayqlmfxecj.supabase.co')
    assert.equal(options.headers.Authorization,authorized.authorization)
    return Response.json({orders:[]})
  })
  assert.equal(result.status,200)
  const body=await result.json()
  assert.equal(body.sales.length,40)
  assert.equal(body.plans.length,4)
  assert.equal(body.sales[0].units,3)
  assert.equal(body.sales[0].orders,2)
  assert.equal(body.sales[1].units,1)
  assert.equal(body.orders.length,6)
  assert.deepEqual(body.orders.filter(o=>o.delivery).map(o=>o.id),['pay_one'])
  assert.deepEqual(body.subscriptions.map(s=>s.state),['active','canceling','paused','past_due'])
  assert.equal(body.subscriptions[0].customer,'member@example.test')
  assert.equal(body.subscriptions[0].name,'Assist Pro')
  assert(!JSON.stringify(body).includes('hidden'))
})

test('all four tiers resolve emails by membership when no profile is available',async()=>{
 const list=entries=>({list:async()=>entries})
 const data=await getReport({
  payments:list(assist.map((p,i)=>({...payment,id:'pay_'+i,product_id:p.id,variant_id:p.variant,membership_id:'mem_'+i}))),
  memberships:list(assist.map((p,i)=>({...membership,product_id:p.id,variant_id:p.variant,id:'mem_'+i}))),
  members:list([]),
 })
 assert.equal(data.subscriptions.length,4)
 assert(data.subscriptions.every(s=>s.customer===payment.customer_email))
 assert(data.sales.every(s=>!s.units))
})
