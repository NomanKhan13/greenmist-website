# Requirements — Milestone 1: Stabilize, Harden & Ship

**Defined:** 2026-12-28 (updated with Supabase DDL context)
**Source:** Brownfield onboarding audit (`.planning/codebase/CONCERNS.md`, `TESTING.md`, `INTEGRATIONS.md`, `DATABASE.md`)

## Build Blockers & Architecture Integrity (Phase 1)

- [x] **ARCH-01:** Relocate all non-route exports (`BookingDataProps`, `distributeGuestsInRooms`, `sanitizeCheckoutQuery`, `buildCheckoutUrl`, `formatCurrency`, `ReservationProp`) out of `app/checkout/page.tsx`, `app/booking-success/[reference]/page.tsx`, and `app/account/reservations/page.tsx` into shared modules (`app/_utils/booking.ts`, `app/_utils/format.ts`, `app/_lib/types.ts`).
- [x] **ARCH-02:** Decouple `app/_lib/data-service.ts` from client components (remove unused `createClient` import from `supabase-server.ts`, add `import "server-only"`, move `UpdateReservation` availability lookup to a Server Action).
- [x] **ARCH-03:** Fix Next.js 16 route prop typing (`params: Promise<{ propertySlug: string }>`) in `app/stays/[propertySlug]/page.tsx` and wrap all client `useSearchParams()` consumers in `<Suspense>` boundaries.
- [x] **ARCH-04:** Centralize shared constants (`TAX_RATE`, occupancy/guest caps) and extract duplicated `SummaryRow`/`PriceRow` components and `formatCurrency` helper.
- [x] **ARCH-05:** Standardize Server Action return shapes (`{ ok: true, data } | { ok: false, error }`) and error handling across `app/_lib/data-service.ts` and `app/_lib/booking-actions.ts`.

## Booking & Account Correctness Bugs (Phase 2)

- [ ] **BUG-01:** Persist `numKids` and selected `add_ons` during booking creation in `app/_components/checkout/checkout.tsx` and `app/_lib/booking-actions.ts` (confirm live element type of `bookings.add_ons` array first).
- [ ] **BUG-02:** Fix `revalidatePath("/account/reservation")` → `revalidatePath("/account/reservations")` in `app/_lib/booking-actions.ts:95`.
- [ ] **BUG-03:** Align booking status casing across `booking-actions.ts` (`"unconfirmed"`), `data-service.ts` (`"CONFIRMED"`), and Supabase RPCs, and add a DB `CHECK` constraint or enum on `bookings.status` (currently unconstrained `text`).
- [ ] **BUG-04:** Fix `UpdateReservation` availability check to use the newly computed `roomsRequired` (not stale `reservation.roomsCount`) and reject `null` returns from `distributeGuestsInRooms`.
- [ ] **BUG-05:** Fix flat-fee (`isDailyPricing === false`) add-on calculation mismatch so checkout, booking drawer, and modification produce identical totals for multi-room stays.
- [ ] **BUG-06:** Fix `handleUpdate` so changing email and full name together updates both; read `user.email` consistently and sync `full_name` across `profiles` and auth metadata; show success feedback in `UpdateUser`.
- [ ] **BUG-07:** Remove hardcoded `John Doe` / `testuser101@gmail.com` defaults in checkout, enforce required fields with user-visible errors, and replace unconfigured `https://placehold.net/default.svg` fallback with a local image asset.
- [ ] **BUG-08:** Fix `/booking-success/[reference]` and checkout rate breakdowns to display true per-night rate + room count and accurate `status`/`isPaid` copy instead of premature `"Reservation Confirmed"` / `"Amount Paid"`.
- [ ] **BUG-09:** Fix remaining functional/UI defects: `showBooking` cleanup on room deselect, `String(undefined)` slug guard, zero-night range guard, `UpdateReservation` error handling & `hasModifications` add-on comparison & timestamp, signup redirect before verification, sold-out badge labeling, disabled `<Link>` navigation, `not-found.tsx` props/nested HTML, hydration (`suppressHydrationWarning`, `createPortal`), and `template.tsx` positioning.

## Security Hardening & Atomic Booking RPCs (Phase 3)

- [ ] **SEC-01:** Recompute `numNights`, `roomsCount`, `basePriceAtBooking`, `addOnsAtBooking`, taxes, and `totalPriceAtBooking` strictly server-side from database rows in `createBookingAction` and `updateReservation`; validate all inputs with `zod`.
- [ ] **SEC-02:** Eliminate mass assignment in `updateReservation` by replacing `.update(payload)` with an explicit field allowlist.
- [ ] **SEC-03:** Implement atomic PostgreSQL RPCs for booking creation and modification (row locking `FOR UPDATE` + capacity check + authoritative pricing in a single transaction) to prevent double-booking race conditions.
- [ ] **SEC-04:** Secure `/booking-success/[reference]` against PII enumeration: replace `nanoid/non-secure` 6-char codes with CSPRNG 10–12+ char codes or opaque signed tokens, restrict `SELECT` columns, and verify ownership or signed confirmation token.
- [ ] **SEC-05:** Link authenticated bookings to `auth.users(id)` via a new `bookings.user_id` column (or migrated FK after retiring legacy `public.guests` — note `bookings.guestId` currently references `public.guests(id)`, **not** `auth.users(id)`!) instead of relying solely on mutable `email`; add explicit `if (!user) redirect("/login")` guards in account Server Components.
- [ ] **SEC-06:** Enforce 8-char password + confirmation checks in `handlePasswordChange`; strip PII/auth debug logs from `auth.ts` and `data-service.ts`; guard/remove hardcoded demo credentials in `components/login-form.tsx`.
- [ ] **SEC-07:** Add baseline HTTP security headers in `next.config.ts` (`CSP`, `HSTS`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) and derive Supabase image hostname from `NEXT_PUBLIC_SUPABASE_URL` with a validated `getStorageImageUrl()` helper.
- [ ] **SEC-08:** Commit versioned Supabase schema, RLS policies, and RPC definitions under `supabase/migrations/` and generate TypeScript DB types. Address DDL hardening gaps: remove `DEFAULT gen_random_uuid()` on `roomType.property_id`, add `NOT NULL` + `CHECK` constraints (`check_out > check_in`, `numAdults >= 1`, `numKids >= 0`, `roomsCount >= 1`, `status`), plan `real`/`double precision` → `numeric(12,2)` migration for money columns, and clarify `check_in`/`check_out` `timestamptz` vs `date` handling and `roomType.totalRooms` vs `public.rooms` inventory truth.

## Automated Testing & CI Verification (Phase 4)

- [ ] **TEST-01:** Configure Vitest and write unit tests covering `distributeGuestsInRooms`, `sanitizeCheckoutQuery`, `buildCheckoutUrl`, `getValidDates`, and shared pricing/tax/add-on math.
- [ ] **TEST-02:** Add unit/integration tests for `createBookingAction`, `updateReservation`, `deleteReservationAction`, auth actions, and `updateSession` route guards.
- [ ] **TEST-03:** Configure Playwright and add E2E tests covering search → property → room → drawer → checkout → success, and login → edit reservation → cancel reservation.
- [ ] **TEST-04:** Add CI workflow running lint, `tsc --noEmit`, unit tests, and `next build`.

## Dead Code Cleanup, Assets & SEO (Phase 5)

- [ ] **PERF-01:** Remove starter leftovers (`components/example.tsx`, `components/component-example.tsx`, `app/vercel.ico`, `public/*.svg`), dead modules (`booking-strip-context.tsx`, `icon-map.ts`, `supabase-client.ts`, unused `data-service.ts` exports), commented duplicate code in `components/ui/sheet.tsx`, and unused `components/ui/*` primitives.
- [ ] **PERF-02:** Remove unused packages (`@base-ui/react`, `lucide-react`, `motion`, `vaul`) and standardize on `cn()` from `lib/utils.ts` and shadcn form primitives.
- [ ] **PERF-03:** Delete unused `public/hero-bg.jpg` and `public/hero-bg-2.jpg` (~10 MB) and compress/resize remaining `public/` images (~39 MB → target < 3–5 MB total WebP/AVIF); replace missing `/images/experiences-hero.jpg` on `/experiences`.
- [ ] **PERF-04:** Add accurate `sizes` props on all `next/image` `fill` images; fix accidental `await` inside `Promise.all` waterfalls in `reservations/page.tsx`, `rooms-list.tsx`, and `checkout/page.tsx`; replace `setTimeout(..., 1000)` search delay with `useTransition`.
- [ ] **SEO-01:** Add `metadataBase`, OpenGraph/Twitter tags, route-level `metadata`/`generateMetadata`, `app/sitemap.ts`, `app/robots.ts`, fix `"munnar"` capitalization, avoid default-date redirects on bare `/stays` URLs, key `<Suspense>` by search params, and fix loader `<h1>` tags and `--font-sans` CSS variables.
- [ ] **UX-01:** Fix remaining minor Tailwind/a11y typos (`aria-valuenow`, `supports-[backdrop-filter]`, `strokeWidth={1.5}`, `leading-tighter`, `Geist` font cleanup, single consolidated loader component) and refresh `README.md` (encoding artifact + setup/env/RPC docs).

## Missing Pages & Auth/Payment Flows (Phase 6)

- [ ] **FEAT-01:** Add `app/auth/callback/route.ts` (PKCE code exchange for email verification and email-change links) and implement `/forgot-password` reset flow (fixing `#` link in `components/login-form.tsx`).
- [ ] **FEAT-02:** Replace hard-delete cancellation with a soft-cancel status flow (`"cancelled"`), confirmation dialog, and 48-hour cancellation policy check matching trust UI copy.
- [ ] **FEAT-03:** Implement missing footer/support pages: `/contact`, `/faq`, `/privacy`, `/terms` (or remove dead links if deferred).
- [ ] **FEAT-04:** Integrate payment gateway (e.g., Razorpay/Stripe), webhook handler to set `isPaid` / `status`, and downloadable receipt/invoice flow on `/booking-success/[reference]`.

---
*Created during `/gsd-onboard` on 2026-12-28*
