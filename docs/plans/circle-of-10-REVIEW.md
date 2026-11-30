# Circle of 10 — review of `feat/believer-circle` (e06697f)

Reviewed 2026-11-30 against `docs/plans/circle-of-10.md`.
Checks: `tsc` pass · `npm test` 38/38 pass · `npm run lint` 0 errors (after ignoring `.open-next/`, see fix 0).

## Fix 0 — already done in the working tree (uncommitted)
- `eslint.config.mjs`: ignore `.open-next/**`, `.wrangler/**`, `.claude/**`. ESLint was linting the
  33 MB Cloudflare build output and crashing (out of memory) — that was the "1,072 errors".

## Blocking

1. **Requesting a seat always fails.** `request-seat-dialog.tsx` calls
   `requestSeat(companyId, …)` but `requestSeat` expects a **circle id**. Pass the circle id
   (from `circle_public_view` → `circle.id`) into `RequestSeatDialog` and use it.
2. **Migration won't run.** In `20261130_believer_circles.sql` (and the copy in `schema.sql`), the
   `circle_terms` SELECT policy references `public.seat_requests` before that table is created.
   Create `seat_requests` (table only) before the `circle_terms` policies, or move the
   `circle_terms` policies after section 13.
3. **Access test script won't run** (`supabase/tests/circle_access.sql`): non-hex UUIDs
   (`ci0000…`, `sr0000…`), inserts `profiles` without matching `auth.users` rows (FK fails), reuses
   the real `teacherdox` slug (unique violation), and uses `\set` (not supported in the Supabase
   SQL editor). Rewrite: insert throwaway `auth.users` rows (the existing `on_auth_user_created`
   trigger creates profiles), use valid UUIDs and a unique slug like `qa-circle-test`, switch
   identity with plain `select set_config('request.jwt.claims', …, true)` + `set local role …`,
   reset with `reset role` between blocks, wrap everything in `begin; … rollback;`.

## Spec gaps (must fix)

4. **Circle card (`circle-card.tsx`) — guardrails and UX:**
   - Missing the section-3 notice on the card ("Founder-declared, non-binding. This is not an offer
     of securities. Qofound does not collect or hold money. Any investment happens directly with
     the founder under applicable law.").
   - Missing seat dots (10 circles; confirmed = filled `bg-brand-forest`) and the perks list.
   - Shows "has not opened a Circle yet" on **every** passport — render nothing when there is no
     public circle (founder sees a "Set up your Circle of 10" link to the edit tab instead).
   - No viewer state: must show, for the signed-in viewer, *Request a seat* (not yet requested) /
     status chip (requested, declined, withdrawn) / **invitation view** (invited, confirmed).
     Signed-out viewers: button goes to `/auth/signup?role=believer`.
   - Use the brand system (section 9): `rounded-2xl border border-line bg-white`, `eyebrow`,
     `display`, `btn-primary` — not the default shadcn Card look. Rename "Equity pool" to
     "Reserved for believers". Place it in the **main column** after the narrative (spec section 8),
     not the sidebar.
5. **Believer invitation view is missing.** `invitation-panel.tsx` is actually the founder's request
   list. Build a believer-facing panel (rename the founder one to `seat-requests-panel.tsx`):
   private terms via `getMySeatForCircle` (seat amount, instrument, discount, "at least X% per seat",
   valuation cap), the 7-step "What happens next" from spec section 7, the footer about legal proof,
   a **Withdraw** button (requested/invited) and a **Show my name publicly** toggle (confirmed).
6. **Confirm gate in the UI.** Founder "Confirm" currently sends `attested: true` silently. Must:
   disable Confirm until checklist `allotment` + `certificates` are ticked (show why), and open a
   confirm dialog with the per-seat attestation checkbox ("Shares/CCPS have been allotted to this
   believer and their share certificate or demat credit has been issued."); only then call
   `confirmSeat(id, { attested: true })`.
7. **Dashboard renders a stray "0".** `{myRequests?.length && (…)}` prints `0` when empty. Use
   `myRequests && myRequests.length > 0 && (…)`. Also show a link "View invitation" for invited
   seats, and don't show the believer's own message on the card (keep it compact: company, status,
   seat number, link).

## Database hardening (should fix)

8. `require_published_to_open` runs only `before update` — make it `before insert or update`.
9. Guard trigger: the founder can currently edit `seat_number`, `confirmed_at`, `circle_id` and
   `allotment_attested_at` outside the confirm transition. Make those immutable for the founder
   except when the status changes to `confirmed` (where the trigger sets them).
10. Show a >7% pool warning in the founder Settings summary (spec section 2) if not present.

## Not issues
- No money / "invest" / "buy" / "token" wording found. All writes go through RLS (no service-role
  bypass). Every action checks the signed-in user and founder ownership server-side.
- The `Database["public"]["Functions"]` typing workaround (`rpc` cast) is acceptable.
