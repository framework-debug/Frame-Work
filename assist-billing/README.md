# FrameWork Assist renewal service

This Whop site handles billing events only. Deploy from this directory only. The public storefront lives in the parent directory.

Whop takes the regular full price at signup. The signed `membership.activated` webhook sends activations to `POST /api/renewal`. Only the four Assist product and variant pairs for FrameWork qualify. The service reads current membership state and sets only `current_period_end` to 08:00 IST (02:30 UTC) on the first day of the calendar month after signup in India. Whop handles subsequent calendar renewals. The handler never submits a charge, changes a price or extends the date based on the retry time.

## Operations

- Run `npm ci`, `node --test test/*.mjs` (Node 24), `npm run build` and `npm run typecheck` before deploying. Tests use a simulated transport and an ephemeral signing key.
- Whop hosting injects the business API credential. Keep the webhook signing key in the encrypted `ASSIST_SIGNING_SECRET` binding. Never put either key in source or the storefront.
- A signed Whop test event without an account checks membership read and manage permissions without looking up sample membership IDs. An unsigned POST must return 401.
- Check webhook deliveries for non-2xx responses. Verify the membership's current status and date before replaying a failed activation. If delivery misses the first at 08:00 IST, Whop does not allow backdating. Review the membership with the customer. Do not issue a catch-up charge automatically.
- If the service is disabled, memberships already anchored retain their date. New checkouts would retain the default 30-day interval. Keep the checkout disclosures and Pricing page aligned with the active policy.

## Admin reports

The private, read-only `GET /api/reports` endpoint uses the portal's Supabase bearer session. Before querying Whop it requires the existing FrameWork admin orders API to accept the session and return the expected response. That API enforces the admin email allowlist. No browser Whop key is needed. The report excludes addresses, tokens, license keys and payment methods and is never cached.

The report reads all paid payment pages and the four Assist membership histories afresh. The shop ranking counts paid units less refunded quantities and omits reversed and fully refunded charges. Subscription payments appear in the order history. Only Whop membership state determines the current plan. Keep the product and variant pairs in `src/catalog.server.ts` aligned with the storefront and admin delivery mappings. The Assist variant allowlist is also used by the renewal service.
