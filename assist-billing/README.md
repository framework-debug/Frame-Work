# FrameWork Assist renewal service

This Whop site handles billing events only. Deploy from this directory only. The public storefront lives in the parent directory.

Whop charges the full price at signup. The signed webhook sends `membership.activated` and `membership.updated` to `POST /api/renewal`. Only the five Assist product and variant pairs for FrameWork qualify. For the four monthly plans, the service handles activation only and sets the first renewal to 08:00 IST (02:30 UTC) on the first day of the next calendar month in India.

Learn charges $11.99 at signup and at the next strictly future 1st or 15th at 08:00 IST, then on both dates each month. On activation and membership updates, read the current live period start and align its end to the next cutoff. A matching end needs no update. Whop's underlying 15-day interval alone will drift. Monitor event delivery and verify the next end after the first actual renewal. The handler changes only `current_period_end` and never submits a charge.

## Operations

- Run `npm ci`, `node --test test/*.mjs` (Node 24), `npm run build` and `npm run typecheck` before deploying. Tests use a simulated transport and an ephemeral signing key.
- Whop hosting injects the business API credential. Keep the webhook signing key in the encrypted `ASSIST_SIGNING_SECRET` binding. Never put either key in source or the storefront.
- A signed Whop test event without an account checks membership read and manage permissions without looking up sample membership IDs. An unsigned POST must return 401.
- Check webhook deliveries for non-2xx responses. Verify the membership's current status and date before replaying a failed activation. If delivery misses a cutoff at 08:00 IST, Whop does not allow backdating. Review the membership with the customer. Do not issue a catch-up charge automatically.
- If the service is disabled, memberships already anchored retain their date. New checkouts would retain the default interval (15 days for Learn, 30 days otherwise). Keep the checkout disclosures and Pricing page aligned with the active policy.

## Admin reports

The private, read-only `GET /api/reports` endpoint uses the portal's Supabase bearer session. Before querying Whop it requires the existing FrameWork admin orders API to accept the session and return the expected response. That API enforces the admin email allowlist. No browser Whop key is needed. The report excludes addresses, tokens, license keys and payment methods and is never cached.

The report reads all paid payment pages and the five Assist membership histories afresh. The shop ranking counts paid units less refunded quantities and omits reversed and fully refunded charges. Subscription payments appear in the order history. Only Whop membership state determines the current plan. Keep the product and variant pairs in `src/catalog.server.ts` aligned with the storefront and admin delivery mappings. The Assist variant allowlist is also used by the renewal service.
