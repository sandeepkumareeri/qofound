# Circle of 10 — build spec

Status: **approved plan, ready to build.** Written 2026-11-30.
Owner: Sandeep (founder). First real circle: **TeacherDox — Circle 001**.

## 1. What we are building

Founders can form a **Circle of First Believers**: at most **10 people**, each taking one
**Believer Seat**. Qofound handles discovery, seat requests, founder selection and the public
record. The money and the legal paperwork happen **privately, outside Qofound**, between the
founder and each believer, run by the founder's company secretary (private placement under the
Companies Act).

**Hard rule: Qofound never collects, holds or moves money.** No payment links, no bank details,
no UPI IDs, no "invest now" buttons anywhere in the product.

## 2. Product decisions (final)

| Setting | Default | Founder can change |
|---|---|---|
| Seats | **10** | 1–10, never more than 10 |
| Seat amount | **₹50,000** | ₹10,000 – ₹5,00,000 |
| Ownership reserved for the circle ("pool") | **5%** | 2–10%; show a warning above 7% |
| Instrument | **CCPS** (converts later, cap + discount) | CCPS or equity |
| Discount (CCPS only) | **20%** | 0–50% |
| Minimum seats to close | **6** | 1 … seats |
| Who chooses believers | **The founder** (requests are reviewed, not first-come) | — |

Derived values (computed in the app, never typed in):
- Total raise = seats × seat amount (default ₹5,00,000)
- Minimum raise = min seats × seat amount (default ₹3,00,000)
- % per seat = pool ÷ seats (default 0.5%)
- Valuation cap = total raise ÷ (pool / 100) (default ₹1,00,00,000)
- Guarantee text: "each seat converts to **at least** {% per seat}" (true because of the cap)

## 3. Language and legal guardrails (apply everywhere)

- Say **"Believer Seat"** / **"Circle of First Believers"**. Never "token", "buy", "invest now",
  "returns", "profit".
- The only public action is **"I believe — request a seat"**, which is non-binding.
- **Seat amount / cap / discount are never shown publicly.** Only the founder and invited or
  confirmed believers can see them (enforced in the database, not just hidden in the UI).
- Show this notice on the circle card, request dialog and invitation view:
  > Founder-declared, non-binding. This is not an offer of securities. Qofound does not collect
  > or hold money. Any investment happens directly with the founder under applicable law.
- Request dialog requires **three acknowledgements** (all must be ticked):
  1. This is not an offer of securities, and no money moves through Qofound.
  2. Early-stage investments can go to zero; I will only commit what I can afford to lose completely.
  3. Any investment happens directly with the founder, under the law, after a private invitation.
- Circle 001 is for **resident Indians only** (note shown in the founder checklist; not enforced in code).

## 4. User journeys

### Founder
1. Dashboard → company → new **Believer Circle** tab.
2. Configure circle: seats, seat amount, pool %, instrument, discount, minimum seats, perks
   (list of short strings), a short note ("why I'm forming this circle"). Live summary shows
   total raise, minimum raise, % per seat, valuation cap, and the >7% warning.
3. Status: **Draft** (only founder sees it) → **Open** (accepting requests) → **Closed**.
   Opening requires the company to be **published**.
4. Review requests (believer name + message + date). Actions: **Invite**, **Decline**.
5. Do the legal private placement off-platform, ticking the **legal checklist** (section 6) as they go.
6. After shares are allotted and the certificate/demat is issued, click **Confirm seat** on each
   believer. Confirming requires (a) checklist steps `allotment` and `certificates` done, and
   (b) a per-seat attestation checkbox: "Shares/CCPS have been allotted to this believer and their
   share certificate or demat credit has been issued." Confirmed believers get a seat number 1–N.

### Believer
1. Sees the **Circle of First Believers** card on a passport: seat dots (filled = confirmed), pool %,
   perks, founder note, status, non-binding notice. No price.
2. Clicks **"I believe — request a seat"** (must be signed in; if not, go to
   `/auth/signup?role=believer`). Writes a message (why I believe / how I can help, max 1000 chars)
   and ticks the 3 acknowledgements.
3. Sees their status on the card and in Dashboard → **My Believer Seats**:
   Requested → Invited → Confirmed (or Declined, or Withdrawn by them).
4. When **Invited**: privately sees the seat terms (amount, instrument, discount, minimum % per
   seat, cap) and "What happens next" (section 7). Can withdraw.
5. When **Confirmed**: chooses whether to show their name publicly ("First Believer #3 of TeacherDox").

### Public visitor
Sees seat dots, confirmed believers who opted in (name + seat number), perks, founder note, and
the notice. Never sees prices, messages, or pending requests.

## 5. Data model (Supabase)

Create one migration file `supabase/migrations/20261130_believer_circles.sql` **and** append the
same SQL to the end of `supabase/schema.sql` (for fresh installs). Do NOT run it against the live
database — the human applies it.

### 5.1 `believer_circles` (one per company)
- `id uuid pk default gen_random_uuid()`
- `company_id uuid not null unique references companies(id) on delete cascade`
- `status text not null default 'draft' check in ('draft','open','closed')`
- `seats_total int not null default 10 check between 1 and 10`
- `pool_percent numeric(4,2) not null default 5 check between 2 and 10`
- `min_seats int not null default 6`, `check (min_seats between 1 and seats_total)`
- `perks text[] not null default '{}'` (max 8 items, each ≤ 120 chars — validate in app)
- `founder_note text` (≤ 1000 chars, validate in app)
- `checklist jsonb not null default '{}'` — map of step id → ISO timestamp completed
- `created_at`, `updated_at` (reuse `public.set_updated_at()` trigger)

RLS:
- SELECT public: `status in ('open','closed')` AND company is published.
- SELECT / INSERT / UPDATE / DELETE founder: company.founder_id = auth.uid().
- Trigger: cannot set status `open` unless company is published.

### 5.2 `circle_terms` (private, 1:1 with circle)
- `circle_id uuid pk references believer_circles(id) on delete cascade`
- `seat_amount_inr int not null default 50000 check between 10000 and 500000`
- `instrument text not null default 'ccps' check in ('ccps','equity')`
- `discount_percent int not null default 20 check between 0 and 50`
- `updated_at`

RLS:
- SELECT: founder of the circle's company, OR the caller has a `seat_requests` row on this circle
  with status in ('invited','confirmed').
- INSERT / UPDATE: founder only.
- **No public SELECT.** (This is how the price stays private.)

### 5.3 `seat_requests`
- `id uuid pk`, `circle_id uuid not null references believer_circles(id) on delete cascade`
- `believer_id uuid not null references profiles(id) on delete cascade`
- `message text` (check `char_length(message) <= 1000`)
- `acknowledged_at timestamptz not null` (set when the 3 boxes are ticked)
- `status text not null default 'requested' check in ('requested','invited','declined','confirmed','withdrawn')`
- `show_publicly boolean not null default false`
- `seat_number int` (assigned on confirm, 1..seats_total, unique per circle)
- `allotment_attested_at timestamptz` (set on confirm)
- `confirmed_at timestamptz`, `created_at`, `updated_at`
- `unique (circle_id, believer_id)`, `unique (circle_id, seat_number)`

RLS:
- SELECT: believer_id = auth.uid() OR caller is founder of the circle's company.
- INSERT: believer_id = auth.uid(), status = 'requested', circle status = 'open',
  caller is NOT the company's founder.
- UPDATE: believer (own row) OR founder (their circle). Field-level rules enforced by trigger below.
- **No public SELECT** — messages and pending requests stay private.

Guard trigger (BEFORE UPDATE, security definer, `set search_path = public`):
- If caller is the believer (and not the founder):
  - may only change `status` to `withdrawn` (from requested/invited) and toggle `show_publicly`;
  - every other column must be unchanged; otherwise raise.
- If caller is the founder:
  - allowed transitions: requested→invited, requested→declined, invited→declined, invited→confirmed;
  - may not change `message`, `believer_id`, `show_publicly`, `acknowledged_at`;
  - on →confirmed: require circle `checklist ? 'allotment'` AND `checklist ? 'certificates'`,
    require `allotment_attested_at` is being set (not null), assign `seat_number` = next free
    number, set `confirmed_at = now()`, and reject if confirmed count would exceed `seats_total`.
- `auth.uid() is null` (SQL editor / service role) bypasses the guard (admin repair).
- Confirmed is final (no transition out of confirmed in v1).

### 5.4 Public read function
`public.circle_public_view(p_company_id uuid)` — `security definer`, `stable`, returns json:
`{ circle: {id, status, seats_total, pool_percent, min_seats, perks, founder_note},
   confirmed_count, seats: [{seat_number, display_name|null}] }`
- Returns null unless the company is published and the circle is open/closed.
- `display_name` = profiles.full_name only when `show_publicly`; otherwise null (seat shows as
  "Anonymous believer").
- Grant execute to anon, authenticated.

### 5.5 Audit
Write `audit_log` rows from server actions for: circle.create, circle.update, circle.status,
terms.update, checklist.update, seat.request, seat.withdraw, seat.invite, seat.decline,
seat.confirm, seat.visibility.

### 5.6 Types
Add the three tables to `src/lib/database.types.ts` (same style as the existing tables) and the
function under `Functions`.

## 6. Founder legal checklist (stored in `believer_circles.checklist`)

Shown in the Circle tab as a step list with checkboxes and short help text. Founder ticks each;
store `{ step_id: ISO timestamp }`. Unticking removes the key.

| id | Step | Help text |
|---|---|---|
| `valuation` | Valuation report | From a registered valuer (needed to issue new shares in an unlisted company). |
| `approvals` | Board + shareholder approvals | Board resolution and shareholders' special resolution for the private placement; MGT-14 filed within 30 days. |
| `bank_account` | Separate bank account | Opened only for share application money. The company can't use this money until allotment. |
| `offer_letters` | Private offer letters (PAS-4) | Sent only to invited believers, by name, with an application form. Never posted publicly. |
| `payments` | Payments received | From each believer's own bank account by NEFT/RTGS/IMPS/cheque. No cash, no third-party payments. |
| `allotment` | Shares/CCPS allotted | Board allots within 60 days of receiving money. If not, refund within 15 days. |
| `pas3` | Return of allotment (PAS-3) | Filed with the Registrar within 15 days of allotment. |
| `certificates` | Certificates / demat issued | Physical certificate within 2 months (small companies) or demat credit. |
| `agreement` | Believer Agreement signed | Conversion terms (cap + discount), information rights, pro-rata, tag-along. No control rights. |

Also show, above the list: "Confirm with your company secretary. This checklist is guidance, not
legal advice. Circle 001 is for resident Indians only (NRI/foreign money triggers FEMA filings)."

**Confirm gate:** the "Confirm seat" button is disabled until `allotment` and `certificates` are
ticked; the confirm dialog also requires the per-seat attestation checkbox (section 4). The
database enforces the same (section 5.3).

## 7. Invitation view — "What happens next" (for invited believers)

1. The founder will send you a private offer letter (PAS-4) and an application form, by name.
2. You'll share your PAN, address proof and bank details (and demat details if required).
3. You pay the seat amount from **your own bank account** into the company's separate share
   application account — never cash, never via Qofound.
4. The company allots your shares/CCPS within 60 days, or refunds you within 15 days after that.
5. You receive: your offer letter + signed application, a payment acknowledgement, an allotment
   letter, a share certificate or demat credit, and your entry in the Register of Members.
6. You sign a short Believer Agreement (conversion terms, information rights, pro-rata, tag-along).
7. The founder confirms your seat on Qofound, and you can choose to show your First Believer badge.

Footer: "Your share certificate or demat credit is your legal proof of ownership. Your Qofound
badge is recognition only."

## 8. Code layout

- `src/lib/circle-math.ts` — pure functions: `totalRaise`, `minRaise`, `percentPerSeat`,
  `valuationCap`, `circleWarnings` (pool > 7%), INR formatting (`₹5,00,000`, Indian grouping).
- `src/lib/validations.ts` — zod: `circleSettingsSchema`, `circleTermsSchema`,
  `seatRequestSchema` (message ≤ 1000, three acknowledgement booleans that must all be true),
  `CHECKLIST_STEPS` constant (section 6).
- `src/lib/actions/circles.ts` (`"use server"`) — every action checks auth + ownership server-side
  and writes audit rows:
  - `getCirclePublic(companyId)` → calls `circle_public_view` RPC
  - `getFounderCircle(companyId)` → circle + terms + all requests with believer names
  - `upsertCircle(companyId, settings, terms)`; `setCircleStatus(circleId, status)`
  - `setChecklistStep(circleId, stepId, done)`
  - `requestSeat(circleId, { message, acks })`; `withdrawSeat(requestId)`; `setSeatVisibility(requestId, show)`
  - `inviteSeat(requestId)`; `declineSeat(requestId)`; `confirmSeat(requestId, { attested: true })`
  - `getMySeatForCircle(circleId)` (own request + terms if invited/confirmed)
  - `listMySeatRequests()` (dashboard)
- Components in `src/components/circles/`:
  - `circle-card.tsx` (server) — public card on the passport, seat dots, names, perks, notice,
    and the viewer-specific state (request button / status / invitation panel).
  - `request-seat-dialog.tsx` (client) — message + 3 acknowledgements.
  - `invitation-panel.tsx` — private terms + "What happens next" (section 7) + withdraw.
  - `circle-manager.tsx` (client) — founder tab: settings + live summary, status control,
    requests table with Invite/Decline/Confirm, legal checklist, confirm dialog with attestation.
- Wire-up:
  - `src/app/companies/[slug]/page.tsx` — render `CircleCard` in the main column after the
    narrative (prominent), only when a public circle exists (or for the founder, a "Set up your
    Circle of 10" prompt).
  - `src/app/dashboard/[slug]/edit/page.tsx` — add a **Believer Circle** tab rendering `CircleManager`.
  - `src/app/dashboard/page.tsx` — add a **My Believer Seats** section (company, status, seat number).
  - `src/app/page.tsx` — add a short **Circle of 10** section (what it is, 10 seats, founder picks,
    money never moves through Qofound) between "How it works" and the audiences section.

## 9. Design rules

Match the existing brand system in `src/app/globals.css`: classes `display`, `eyebrow`,
`btn-primary`, `btn-secondary`, `field`; colors `ink`, `ink-soft`, `paper`, `paper-2`, `line`,
`line-strong`, `brand-forest`, `brand-gold`, `brand-pale-green`, `brand-muted-text`.
Cards: `rounded-2xl border border-line bg-white`. Seat dots: 10 circles; confirmed = filled
`bg-brand-forest`, open = `border border-line-strong`. Use `grid-cols-1` on single-column grids
(prevents mobile overflow). Use `sonner` `toast` for feedback. Mobile-first; no horizontal scroll at
375px. Keep existing pages' look unchanged except for the additions above.

## 10. Tests and checks

- Unit tests (vitest) in `src/lib/circle-math.test.ts` and `src/lib/validations.test.ts`:
  defaults give ₹5,00,000 / ₹3,00,000 / 0.5% / ₹1 crore cap; warning above 7%; seat amount and
  pool bounds; min_seats ≤ seats; request schema rejects missing acknowledgements.
- `supabase/tests/circle_access.sql` — a script the human runs in the Supabase SQL editor, inside
  `begin; … rollback;`, simulating roles with
  `set local role authenticated; select set_config('request.jwt.claims', json_build_object('sub', '<uuid>')::text, true);`
  and `set local role anon;`. It must create its own throwaway auth users / company / circle and
  prove: anon can't read `circle_terms` or `seat_requests`; a believer can't read other believers'
  requests or the terms before invitation; a believer can't invite/confirm themselves; the founder
  can't request a seat; confirm fails before `allotment` + `certificates`; confirm fails beyond
  `seats_total`; the public function hides names unless `show_publicly`. Each check should
  `raise exception` on failure and `raise notice 'PASS: …'` on success.
- Must pass: `npx tsc --noEmit`, `npm run lint` (0 errors), `npm test`, `npm run build`.

## 11. Out of scope (v1)

Payments, escrow, bank details, tokens/blockchain, trading/reselling seats, emails/notifications,
automated legal documents, KYC/PAN collection, multiple circles per company.

## 12. Done when

- All of sections 5–10 implemented on branch `feat/believer-circle`, committed, **not pushed**.
- `docs/plans/circle-of-10-HANDOFF.md` written: what was built, files changed, the exact SQL to
  apply (migration path), how to run the access test, anything skipped or uncertain.
- The human then (back in the main Claude session): reviews, applies the SQL to Supabase, runs the
  access test, links TeacherDox to `sandeep@teacherdox.com` as founder, merges and deploys.
