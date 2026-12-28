# Roadmap — GreenMist Website

## Milestone 1: Stabilize, Harden & Ship

**Goal:** Resolve build blockers, correctness bugs, and high-severity security/race-condition risks in the existing booking platform, establish automated test coverage, optimize the ~49 MB asset payload and SEO, and complete missing production flows.

**Total Phases:** 6

| # | Phase | Requirements | Status |
|---|-------|--------------|--------|
| 1 | Build Blockers & Core Data Integrity | ARCH-01..ARCH-05 | Complete |
| 1.1 | Homepage UI/UX Polish *(Inserted)* | UIUX-01..UIUX-05 | Complete |
| 1.2 | Stays Page Symmetry & Wayfinding *(Inserted)* | UIUX-06..UIUX-09 | Complete |
| 1.3 | Property Detail Symmetry *(Inserted)* | UIUX-10..UIUX-13 | Complete |
| 1.4 | Booking Sheet Symmetry *(Inserted)* | UIUX-14..UIUX-17 | Complete |
| 1.5 | Checkout Page Symmetry *(Inserted)* | UIUX-18..UIUX-21 | Complete |
| 1.6 | Confirmation & Auth Symmetry *(Inserted)* | UIUX-22..UIUX-25 | Complete |
| 1.7 | Account & Modify Sheet Symmetry *(Inserted)* | UIUX-26..UIUX-29 | Complete |
| 2 | Booking & Account Correctness Bugs | BUG-01..BUG-09 | Pending |
| 3 | Security Hardening & Atomic Booking RPCs | SEC-01..SEC-08 | Pending |
| 4 | Automated Testing & CI Verification | TEST-01..TEST-04 | Pending |
| 5 | Dead Code Cleanup, Assets & SEO | PERF-01..PERF-04, SEO-01, UX-01 | Pending |
| 6 | Missing Pages & Auth/Payment Flows | FEAT-01..FEAT-04 | Pending |

---

### Phase 1: Build Blockers & Core Data Integrity
**Objective:** Make production `next build` and TypeScript strictness rock-solid and establish clean server/client boundaries with shared domain types and helpers.
- Relocate illegal non-route exports from `page.tsx` files (`ARCH-01`)
- Decouple `data-service.ts` (`next/headers`) from client components and mark `"server-only"` (`ARCH-02`)
- Fix Next.js 16 `params` Promise typing and wrap `useSearchParams()` in `<Suspense>` (`ARCH-03`)
- Extract shared constants (`TAX_RATE`, occupancy limits), `formatCurrency`, and `SummaryRow`/`PriceRow` (`ARCH-04`)
- Standardize error/return contracts across `data-service.ts` and `booking-actions.ts` (`ARCH-05`)

**Exit criteria:** `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build` pass cleanly with zero route-export or `next/headers` client-import errors.

---

### Phase 2: Booking & Account Correctness Bugs
**Objective:** Ensure every booking, modification, cancellation, and profile update persists accurate data and shows truthful feedback.
- Persist `numKids` and `add_ons` on create (`BUG-01`)
- Fix `revalidatePath("/account/reservations")` typo (`BUG-02`)
- Align booking status casing across TS and SQL RPCs (`BUG-03`)
- Fix `UpdateReservation` stale `roomsCount` and `null` kid-policy pass-through (`BUG-04`)
- Unify flat-fee add-on pricing across drawer, checkout, and modification (`BUG-05`)
- Fix `handleUpdate` simultaneous name+email updates, `user.email` consistency, and success toast/banner (`BUG-06`)
- Remove hardcoded checkout test defaults & fix missing-thumbnail fallback (`BUG-07`)
- Fix `/booking-success/[reference]` and checkout rate breakdowns and status/payment copy (`BUG-08`)
- Resolve remaining UI/state/hydration defects (`BUG-09`)

**Exit criteria:** Manual walkthrough of create → view → modify → cancel → profile update passes with exact pricing and no silent failures.

---

### Phase 3: Security Hardening & Atomic Booking RPCs
**Objective:** Eliminate client-controlled pricing, mass assignment, race conditions, PII enumeration, and unversioned schema risks.
- Server-side pricing recomputation + `zod` input validation (`SEC-01`)
- Explicit allowlist in `updateReservation` (`SEC-02`)
- Atomic PostgreSQL RPCs with `FOR UPDATE` locking for create/update (`SEC-03`)
- CSPRNG booking codes / opaque tokens + ownership checks on `/booking-success/[reference]` (`SEC-04`)
- Link authenticated bookings to `auth.users(id)` (`user_id` or retargeted FK — `bookings.guestId` currently references legacy `public.guests(id)`) + defense-in-depth auth guards (`SEC-05`)
- Stronger password change validation, PII log removal, demo credential guard (`SEC-06`)
- Security headers in `next.config.ts` + env-derived Supabase image config (`SEC-07`)
- Versioned `supabase/migrations/`, DDL constraint/type hardening (`status`, `NOT NULL`/`CHECK`, money types, `roomType.property_id` default, `timestamptz` vs `date`), and generated DB TypeScript types (`SEC-08`)

**Exit criteria:** Forged Server Action payloads are rejected, concurrent double-bookings are prevented at DB level, and no PII appears in logs or unauthenticated confirmation lookups.

---

### Phase 4: Automated Testing & CI Verification
**Objective:** Lock in correctness with unit, Server Action, and E2E tests plus CI checks.
- Vitest setup + pricing/date/query/occupancy unit tests (`TEST-01`)
- Server Action, auth, and `updateSession` tests (`TEST-02`)
- Playwright setup + core booking and account E2E flows (`TEST-03`)
- CI pipeline running lint, typecheck, unit tests, and build (`TEST-04`)

**Exit criteria:** Critical math and booking/account flows are covered by automated tests passing in CI.

---

### Phase 5: Dead Code Cleanup, Assets & SEO
**Objective:** Trim repo/bundle bloat, optimize ~49 MB of images, fix data waterfalls, and complete SEO/metadata.
- Remove starter/template leftovers, dead modules, and commented duplicates (`PERF-01`)
- Remove unused deps (`@base-ui/react`, `lucide-react`, `motion`, `vaul`) and unify on `cn()` / shadcn forms (`PERF-02`)
- Delete unused hero assets and optimize remaining `public/` images + fix missing `/images/experiences-hero.jpg` (`PERF-03`)
- Add `sizes` props, fix `Promise.all` waterfalls, replace fake `setTimeout` delay (`PERF-04`)
- Route metadata, OpenGraph, `sitemap.ts`, `robots.ts`, default-date SSR without redirect, font CSS fix (`SEO-01`)
- Minor Tailwind/a11y fixes and `README.md` refresh (`UX-01`)

**Exit criteria:** Unused files/deps removed, `public/` payload dramatically reduced, zero 404 assets on `/experiences`, and complete route SEO metadata.

---

### Phase 6: Missing Pages & Auth/Payment Flows
**Objective:** Close the remaining production feature gaps.
- `app/auth/callback/route.ts` and `/forgot-password` flow (`FEAT-01`)
- Soft-cancellation policy flow with confirmation dialog and 48h rule (`FEAT-02`)
- `/contact`, `/faq`, `/privacy`, `/terms` pages (`FEAT-03`)
- Payment gateway, webhooks, and receipt/invoice download (`FEAT-04`)

**Exit criteria:** Every footer/auth/receipt link resolves cleanly and bookings support real payment and cancellation lifecycle.

---
*Next step: Run `/gsd-discuss-phase 1` or `/gsd-plan-phase 1` to begin Phase 1.*
