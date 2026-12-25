import type { WhopClient, Whop } from '@whop/sdk'
import { account, whop } from './whop.server.ts'
import { assist } from './catalog.server.ts'
import { unwrapWebhook } from '@whop/sdk/helpers'

const plans = new Map<string, string>(assist.map(p => [p.variant, p.id]))

type Activation = {
  type: string
  account_id?: string
  data: Whop.Membership
}

function isAssist(m: Whop.Membership) {
  return m?.account?.id === account && plans.has(m.variant_id) &&
    plans.get(m.variant_id) === m.product_id && /^mem_[A-Za-z0-9]+$/.test(m.id)
}

export function nextFirst(signup: string) {
  // Select the next calendar month in India. 08:00 IST is 02:30 UTC year-round.
  const date = new Date(Date.parse(signup) + 330 * 60_000)
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 2, 30)).toISOString()
}

// The two cutoffs fall on the same UTC and Indian calendar dates.
export function nextLearn(start: number) {
  const date = new Date(start)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  for (const day of [1, 15]) {
    const cutoff = Date.UTC(year, month, day, 2, 30)
    if (start < cutoff) return new Date(cutoff).toISOString()
  }
  return new Date(Date.UTC(year, month + 1, 1, 2, 30)).toISOString()
}

async function handle(event: Activation, client: WhopClient) {
  if (event.type !== 'membership.activated' && event.type !== 'membership.updated') return 'ignored'

  // Signed Whop test deliveries have no account and contain fictional IDs.
  if (!event.account_id) {
    const required = ['member:basic:read', 'member:manage']
    const { data } = await client.permissions.list({ resource_id: account, actions: required.join(',') })
    if (!required.every(name => data.some(p => p.action === name && p.granted))) {
      throw Error('Missing membership access')
    }
    return 'signed test passed and membership permissions confirmed'
  }

  const activation = event.data
  if (event.account_id !== account || !isAssist(activation)) return 'ignored'
  const learn = activation.variant_id === 'plan_kKWqcBKCkSIPT'
  if (event.type === 'membership.updated' && !learn) return 'ignored'
  const id = activation.id
  const m = await client.memberships.retrieve({ id })
  if (!isAssist(m) || m.id !== id || m.variant_id !== activation.variant_id ||
      m.status !== 'active' || m.billing_period_days !== (learn ? 15 : 30) || m.cancel_at_period_end ||
      m.canceled_at || m.expires_at || m.most_recent_action === 'paused_at' ||
      m.collection_method === 'send_invoice' || m.split_pay_required_payments ||
      m.renewal_price?.currency !== 'usd' || !(Number(m.renewal_price.amount) > 0)) {
    return 'ignored'
  }

  // Re-read the live period so replays and updates from our own PATCH converge.
  if (learn && Number(m.renewal_price.amount) !== 11.99) return 'ignored'
  const end = Date.parse(m.current_period_end ?? '')
  const start = Date.parse(m.current_period_start ?? '')
  if (!Number.isFinite(start) || !Number.isFinite(end)) throw Error('Incomplete billing period')
  const target = learn ? nextLearn(start) : nextFirst(m.created_at)
  // Ignore replays after a renewal under the previous midnight UTC schedule.
  if ((!learn && start >= Date.parse(target) - 150 * 60_000) || end === Date.parse(target)) return 'already processed'
  if (Date.parse(target) <= Date.now() || end <= Date.now()) {
    // Whop cannot backdate a renewal. Flag this for review instead of issuing a charge.
    throw Error('Renewal deadline passed')
  }
  const updated = await client.memberships.update(
    { id, current_period_end: target },
    { idempotencyKey: `assist-${learn ? 'learn' : 'first'}-0800ist-${id}-${target.slice(0, 10)}` },
  )
  if (updated.id !== id || Date.parse(updated.current_period_end ?? '') !== Date.parse(target)) {
    throw Error('Renewal date was not confirmed')
  }
  return 'scheduled'
}

export async function receive(request: Request, key: string | undefined, connect = whop) {
  if (!key) return new Response('Service unavailable', { status: 503 })
  if (!request.headers.has('webhook-signature')) return new Response('Unauthorized', { status: 401 })
  let event: Activation
  try {
    event = unwrapWebhook<Activation>(await request.text(), {
      key, headers: Object.fromEntries(request.headers),
    })
  } catch {
    return new Response('Unauthorized', { status: 401 })
  }
  try {
    return new Response(await handle(event, connect()))
  } catch (error) {
    // Do not log event bodies, membership details or API response bodies.
    const code = error instanceof Error && 'statusCode' in error ? error.statusCode : 'unconfirmed'
    console.error('Assist renewal failed', code)
    return new Response('Renewal unconfirmed', { status: 503 })
  }
}
