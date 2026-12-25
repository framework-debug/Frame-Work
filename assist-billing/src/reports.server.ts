import type { Whop, WhopClient } from '@whop/sdk'
import { account, whop } from './whop.server.ts'
import { products, assist } from './catalog.server.ts'

const portal = 'https://www.frameworks.sbs'
const adminOrders = 'https://ynfjdxfvhxayqlmfxecj.supabase.co/functions/v1/framework-admin/orders'
const headers = {
  'Access-Control-Allow-Origin': portal,
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Cache-Control': 'private, no-store',
  'Vary': 'Origin, Authorization',
  'X-Content-Type-Options': 'nosniff',
}

function failure(status: number, error: string) {
  return Response.json({ error }, { status, headers })
}

// The existing admin function checks both the Supabase session and the admin allowlist.
// An arbitrary signed-in Supabase user must never be able to read the business account.
export async function reports(request: Request, connect = whop, verify: typeof fetch = (url, options) => fetch(url, options)) {
  const origin = request.headers.get('origin')
  if (origin && origin !== portal) return failure(403, 'Origin not allowed.')
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (request.method !== 'GET') return failure(405, 'Read only.')
  const authorization = request.headers.get('authorization')
  if (!authorization || !/^Bearer [\w.-]+$/i.test(authorization)) return failure(401, 'Sign in first.')
  try {
    const auth = await verify(adminOrders, {
      headers: { Authorization: authorization, 'Cache-Control': 'no-store' }, redirect: 'manual',
    })
    if (auth.status === 401 || auth.status === 403) return failure(401, 'Please sign in again.')
    if (auth.status !== 200 || !Array.isArray((await auth.json()).orders)) {
      console.error('Admin verification failed', auth.status)
      return failure(503, 'Admin access could not be confirmed. Try refreshing.')
    }
  } catch (error) {
    console.error('Admin verification unavailable', error instanceof Error && error.message.includes('redirect') ? 'redirect' : 'transport')
    return failure(503, 'Admin access could not be confirmed. Try refreshing.')
  }
  try {
    return Response.json(await getReport(connect()), { headers })
  } catch (e) {
    console.error('Whop reports unavailable', e instanceof Error && 'statusCode' in e ? e.statusCode : 'unavailable')
    return failure(502, 'Could not load Whop reports. Try refreshing.')
  }
}

type Item = Whop.ReceiptLineItem & { refunded_quantity?: number }
const byProduct = new Map<string, typeof products[number]>(products.map(p => [p.id, p]))
const byVariant = new Map<string, typeof products[number]>(products.map(p => [p.variant, p]))
const amount = (money: Whop.Money | null) => money && ({ amount: money.amount, currency: money.currency })

function orderRow(p: Whop.Payment) {
  const total = Number(p.total?.amount)
  const refunded = Number(p.refunded_amount?.amount ?? 0)
  const reversed = p.auto_refunded || ['auto_refunded', 'refunded', 'dispute_lost'].includes(p.substatus ?? '') ||
    (total > 0 && refunded >= total) || (p.refunded_at && !refunded && p.substatus !== 'partially_refunded')
  const partial = !reversed && (refunded > 0 || p.substatus === 'partially_refunded')
  const paid = !reversed && total > 0
  const status = p.substatus === 'dispute_lost' ? 'Reversed' : reversed ? 'Refunded' :
    partial ? 'Partial refund' : paid ? 'Paid' : 'No charge'
  const items = (p.line_items?.length ? p.line_items : [null]).map((line: Item | null) => {
    const variant = line?.variant_id ?? p.variant_id
    const product = line?.product_id ?? p.product_id
    const entry = byProduct.get(product ?? '') ?? byVariant.get(variant ?? '')
    const quantity = line?.quantity ?? 1
    return {
      code: entry?.code ?? line?.sku ?? product ?? variant ?? 'Other',
      name: entry?.name ?? line?.product_title ?? line?.label ?? 'Other payment',
      quantity,
      units: paid ? Math.max(0, quantity - (line?.refunded_quantity ?? 0)) : 0,
      deliverable: entry?.kind === 'download' && entry.variant === p.variant_id,
    }
  })
  return {
    id: p.id, customer: p.customer_email ?? p.user?.username ?? p.member_id,
    membership: p.membership_id, reason: p.billing_reason, source: p.checkout_surface,
    paid_at: p.paid_at ?? p.created_at, total: amount(p.total), refund: amount(p.refunded_amount),
    status, paid, items, delivery: paid && !partial && items.length === 1 && items[0].deliverable,
  }
}

function subscriptionRow(m: Whop.Membership & { cancels_at?: string }, contact?: Whop.Member, email?: string) {
  const plan = byVariant.get(m.variant_id)!
  const paused = m.most_recent_action === 'paused_at'
  const ending = m.cancel_at_period_end || !!m.cancels_at
  const state = m.status === 'active' || m.status === 'trialing'
    ? (paused ? 'paused' : ending ? 'canceling' : m.status) : m.status
  return {
    id: m.id, name: plan.name, code: plan.code, state,
    customer: contact?.email || email || contact?.display_name || m.user_id || m.member_id || 'Unclaimed',
    username: contact?.user?.username, member: m.member_id, user: m.user_id,
    started: m.created_at, price: amount(m.renewal_price), periodStart: m.current_period_start,
    canceled: m.canceled_at, action: m.most_recent_action, actionAt: m.most_recent_action_at,
    periodEnd: m.current_period_end, ends: m.cancels_at ?? m.expires_at,
  }
}

export async function getReport(client: WhopClient) {
  const scope = { account_id: account, first: 100 }
  const filter = { ...scope, variant_ids: assist.map(p => p.variant) }
  const [payments, subscriptions] = await Promise.all([
    client.payments.list({ ...scope, status: 'paid', order: 'paid_at', direction: 'desc' }),
    client.memberships.list(filter),
  ])
  const orders = new Map<string, ReturnType<typeof orderRow>>()
  const emails = new Map<string, string>()
  // SDK async iterators follow every cursor. Dedupe by payment and membership ID.
  for await (const p of payments) {
    if (p.account_id !== account || p.status !== 'paid' || orders.has(p.id)) continue
    orders.set(p.id, orderRow(p))
    if (p.membership_id && p.customer_email && !emails.has(p.membership_id)) {
      emails.set(p.membership_id, p.customer_email)
    }
  }
  const memberships = new Map<string, Whop.Membership>()
  for await (const m of subscriptions) {
    if (m.account?.id !== account || !assist.some(a => a.variant === m.variant_id && a.id === m.product_id)) continue
    memberships.set(m.id, m)
  }
  const buyers = new Map<string, Whop.Member>()
  if (memberships.size) {
    for await (const buyer of await client.members.list(filter)) {
      if (buyer.account_id === account) buyers.set(buyer.id, buyer)
    }
  }
  const subscriptionsByUser = Array.from(memberships.values(), m =>
    subscriptionRow(m, buyers.get(m.member_id ?? ''), emails.get(m.id)))
  const sales = products.filter(p => p.kind !== 'assist').map(({ name, code }) => {
    let units = 0, count = 0, last = ''
    for (const order of orders.values()) {
      const sold = order.items.reduce((n, i) => n + (i.code === code ? i.units : 0), 0)
      if (!sold) continue
      units += sold
      count++
      if (!last || Date.parse(order.paid_at) > Date.parse(last)) last = order.paid_at
    }
    return { name, code, units, orders: count, last }
  }).sort((a, b) => b.units - a.units || a.name.localeCompare(b.name))

  return {
    asOf: new Date().toISOString(), sales, orders: [...orders.values()],
    plans: assist.map(({code, name}) => ({code, name})), subscriptions: subscriptionsByUser,
  }
}
