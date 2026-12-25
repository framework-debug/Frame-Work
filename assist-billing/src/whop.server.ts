import { WhopClient } from '@whop/sdk'

export const account = 'biz_yX5VpbFA8KJeod'

export function whop() {
  return new WhopClient({
    token: process.env.WHOP_API_KEY ?? '',
    baseUrl: `${process.env.WHOP_API_ORIGIN ?? 'https://api.whop.com'}/api/v1`,
    apiVersionDate: '2026-12-08-5',
    timeoutInSeconds: 5,
    maxRetries: 0, // Whop redelivers failing events. Re-read state on every retry.
  })
}
