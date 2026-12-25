import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomBytes } from 'node:crypto'
import { WhopClient } from '@whop/sdk'
import { nextFirst, receive } from '../src/renewal.server.ts'

const key = 'ws_' + randomBytes(32).toString('hex')
const account = 'biz_yX5VpbFA8KJeod'
const plans = [
  ['plan_lyBSplH5Wf8hu', 'prod_TClwLwSHYLvBs', '39.99'],
  ['plan_KEYT13YSpSsVI', 'prod_Y8Pp5n6mHFQ64', '49.99'],
  ['plan_0eOMhO9BuxnTG', 'prod_ceXlwdYryacgZ', '59.99'],
  ['plan_vvZYvXtQxUlWY', 'prod_Sg8Zej0unuQhG', '99.99'],
]
function signup([variant_id, product_id, amount] = plans[0]) {
  return {
    id: 'mem_Simulated', account: { id: account }, variant_id, product_id,
    status: 'active', billing_period_days: 30, collection_method: 'charge_automatically',
    renewal_price: { amount, currency: 'usd' }, cancel_at_period_end: false,
    created_at: '2031-12-31T18:29:59Z', current_period_start: '2031-12-31T18:29:59Z',
    current_period_end: '2032-01-30T23:58:59Z',
  }
}
function signed(m, changes = {}, age = 0) {
  const id = 'msg_simulated'
  const raw = JSON.stringify({ id, type: 'membership.activated', account_id: account, data: m, ...changes })
  const ts = Math.floor(Date.now() / 1000) - age
  const mac = createHmac('sha256', key).update([id, ts, raw].join('.')).digest('base64')
  return new Request('https://example.invalid/api/renewal', {
    method: 'POST', body: raw,
    headers: { 'webhook-id': id, 'webhook-timestamp': String(ts), 'webhook-signature': 'v1,' + mac },
  })
}
test('short months, leap day, the first itself, offsets and year rollover', () => {
  for (const [date, expected] of [
    ['2028-02-29T23:59:59+05:30','2028-03-01'], ['2027-02-28T10:00:00Z','2027-03-01'],
    ['2027-01-01T00:00:00Z','2027-02-01'], ['2027-04-01T01:00:00+05:30','2027-05-01'],
    ['2026-12-31T18:30:00Z','2027-02-01'], ['2026-12-31T18:29:59Z','2027-01-01'],
    ['2026-12-25T08:30:00Z','2027-01-01'],
  ]) assert.equal(nextFirst(date), expected + 'T02:30:00.000Z')
})

for (const plan of plans) {
  test(plan[0] + ' changes only the first renewal date, once', async () => {
    const data = signup(plan)
    const request = signed(data)
    const retry = request.clone()
    const calls = []
    const api = new WhopClient({
      token: 'simulation', baseUrl: 'https://example.invalid/api/v1',
      fetch: async (input, init) => {
        const req = new Request(input, init)
        assert.equal(req.url, 'https://example.invalid/api/v1/memberships/mem_Simulated')
        calls.push(req.method)
        if (req.method === 'PATCH') {
          assert.equal(req.headers.get('idempotency-key'), 'assist-first-0800ist-mem_Simulated-2032-01-01')
          const body = await req.json()
          assert.deepEqual(body, { current_period_end: '2032-01-01T02:30:00.000Z' })
          Object.assign(data, body)
        }
        return Response.json(data)
      },
    })
    assert.equal(await (await receive(request, key, () => api)).text(), 'scheduled')
    assert.equal(await (await receive(retry, key, () => api)).text(), 'already processed')
    assert.deepEqual(calls, ['GET', 'PATCH', 'GET'])
  })
}

test('rejects expired or invalid signatures before any API call', async () => {
  const rejected = () => { throw Error('unexpected API call') }
  assert.equal((await receive(signed(signup()), key + 'wrong', rejected)).status, 401)
  assert.equal((await receive(signed(signup(), {}, 600), key, rejected)).status, 401)
})
test('unrelated accounts, plans, products and event types never read a member', async () => {
  for (const change of [
    {account_id: 'biz_elsewhere'}, {type: 'membership.deactivated'},
    {data: {...signup(), variant_id: 'plan_elsewhere'}}, {data: {...signup(), product_id: 'prod_elsewhere'}},
  ]) assert.equal(await (await receive(signed(signup(), change), key, () => ({}))).text(), 'ignored')
})
test('recheck state and skip changed, paused, canceled, non-monthly or already renewed members', async () => {
  for (const change of [
    {status: 'canceled'}, {cancel_at_period_end: true}, {most_recent_action: 'paused_at'},
    {collection_method: 'send_invoice'}, {billing_period_days: 365}, {status: 'trialing'},
    {renewal_price: null}, {current_period_start: '2032-01-01T00:00:10Z'}, signup(plans[2]),
  ]) {
    const member = {...signup(), ...change}
    const client = {memberships: {retrieve: async () => member}}
    assert.equal((await receive(signed(signup()), key, () => client)).status, 200)
  }
})
test('signed Whop sample checks permissions and does not look up fake IDs', async () => {
  const client = {permissions: {list: async ({actions}) => ({
    data: actions.split(',').map(action => ({action, granted: true})),
  })}}
  const sample = signed(signup(), {account_id: undefined})
  assert.match(await (await receive(sample, key, () => client)).text(), /permissions confirmed/)
})

test('Learn anchors each period on the next 1st or 15th at 08:00 IST, including retries', async () => {
  const m = signup(['plan_kKWqcBKCkSIPT','prod_nm36zdZwWkTBp','11.99'])
  m.billing_period_days = 15
  const updates = []
  const api = { memberships: {
    retrieve: async () => m,
    update: async patch => { updates.push(patch); return Object.assign(m, patch) },
  }}
  for (const [start, target] of [
    ['2031-12-31T23:59:59Z','2032-01-01'],
    ['2032-01-01T02:30:00Z','2032-01-15'],
    ['2032-01-15T02:29:59Z','2032-01-15'],
    ['2032-01-15T02:30:00Z','2032-02-01'],
    ['2032-02-15T02:30:01Z','2032-03-01'],
    ['2033-02-15T02:30:00Z','2033-03-01'],
  ]) {
    m.current_period_start = start
    m.current_period_end = new Date(Date.parse(start) + 15 * 86400000).toISOString()
    const type = updates.length ? 'membership.updated' : 'membership.activated'
    const send = async () => (await receive(signed(m,{type}),key,()=>api)).text()
    assert.equal(await send(),'scheduled')
    assert.deepEqual(updates.at(-1),{id:m.id,current_period_end:target+'T02:30:00.000Z'})
    assert.equal(await send(),'already processed')
  }
  assert.equal(updates.length,6)
  assert.equal(await (await receive(signed(signup(),{type:'membership.updated'}),key,()=>({}))).text(),'ignored')
})
