# Testing Patterns

**Analysis Date:** 2026-12-28

## Test Framework

**Runner:**
- **Not detected.** Neither `vitest`, `jest`, `@playwright/test`, `cypress`, nor `@testing-library/*` is installed in `package.json`.

**Assertion Library:**
- **Not detected.**

**Configuration Files:**
- **Not detected.** No `vitest.config.*`, `jest.config.*`, `playwright.config.*`, or `cypress.config.*` files exist in the repository.

**CI Workflows:**
- **Not detected.** No `.github/workflows/` or other CI configuration files exist in the repository root.

**Test Scripts in `package.json`:**
- None. Only `dev` (`next dev`), `build` (`next build`), `start` (`next start`), and `lint` (`eslint`) are defined in `package.json`.

## Verification Commands & Current Baseline

Environment observed: Node `v24.19.0`, `pnpm` `11.22.0` (`pnpm-lock.yaml` present).

```bash
pnpm exec tsc --noEmit   # TypeScript typecheck (no package.json script defined)
pnpm lint                # ESLint 9 (eslint-config-next/core-web-vitals + typescript)
pnpm build               # Next.js production build (requires Supabase env vars in .env.local)
```

**Observed Baseline (2026-12-28):**
- **`pnpm exec tsc --noEmit`:** Exited `0` (0 type errors).
- **`pnpm exec eslint .`:** Exited `1` (**28 problems: 5 errors, 23 warnings**):
  - Errors (all `@typescript-eslint/no-explicit-any`): `app/_lib/auth.ts` lines `19`, `35`, `75`, `120`; `app/_lib/booking-actions.ts` line `151`.
  - Warnings: 22 `@typescript-eslint/no-unused-vars` and 1 `@next/next/no-img-element` (`components/component-example.tsx:85`).
- **`pnpm build`:** Not executed during this quality audit.

## Test File Organization

**Existing Test Files:**
- **0 test files found** across `app/`, `components/`, `lib/`, and root (`*.test.*` / `*.spec.*` scan returned empty).

**Recommended Location (once a runner is added):**
- **Unit tests:** Co-locate pure logic tests alongside source files (e.g., `app/_utils/validation.test.ts`) or mirror paths under `__tests__/` for server actions and route helpers (`app/checkout/page.test.ts`, `app/_lib/booking-actions.test.ts`).
- **Integration / E2E tests:** Place Playwright specs in `e2e/` at the repository root (outside `app/` so Next.js ignores them).

## Test Structure

No existing test suites to mirror. When introducing tests:
- Prefer **Vitest** for fast TypeScript/ESM unit and module tests (matches `"module": "esnext"` and `@/*` path alias in `tsconfig.json`).
- Prefer **Playwright** for end-to-end flows covering App Router redirects, server actions, URL canonicalization, and Supabase-backed pages.
- Avoid refactoring purely for testability until high-value pure helpers (`getValidDates`, `sanitizeCheckoutQuery`, `distributeGuestsInRooms`, `buildCheckoutUrl`) are covered; extract duplicated pricing logic into a single pure helper before testing it.

## Mocking

**Not configured yet.** When adding unit tests, mock external boundaries only:
- **What to Mock:**
  - `next/navigation` (`redirect`, `notFound`, `useRouter`, `usePathname`, `useSearchParams`)
  - `next/cache` (`revalidatePath`)
  - `next/headers` (`cookies`)
  - Supabase clients (`app/_lib/supabase.ts`, `app/_lib/supabase-server.ts`, `app/_lib/supabase-middleware.ts`) — return deterministic `{ data, error }` shapes for `.from(...)`, `.rpc(...)`, and `.auth.*` calls.
  - `nanoid/non-secure` (`customAlphabet`) when asserting generated `GM-XXXXXX` booking codes.
  - System clock (`vi.useFakeTimers()` / `vi.setSystemTime(...)`) when testing `getValidDates` in `app/_utils/validation.ts` and `checkBookingStatus` in `app/_components/account/reservation-card.tsx`.
- **What NOT to Mock:**
  - Pure date, query sanitization, guest distribution, URL building, and pricing math functions.
  - `date-fns` helpers.

## Coverage

**Requirements:** None enforced.

**View Coverage:** Not configured.

## Test Types

**Unit Tests:** Not used yet.
**Integration Tests:** Not used yet.
**E2E Tests:** Not used yet.

## Critical Flow Testing Gaps

Every critical flow below currently has **0% automated test coverage**. Prioritized from concrete bugs and risk areas observed in the source code:

### 1. Pricing Calculations & Add-on Math (Priority: High)
- **Files:** `app/_components/booking-drawer/use-drawer-info.ts`, `app/_components/checkout/checkout.tsx`, `app/_components/account/update-reservation.tsx`, `app/booking-success/[reference]/page.tsx`
- **What's untested / observed discrepancies:**
  - `use-drawer-info.ts` (lines 62–69) and `checkout.tsx` (lines 281–286) multiply **daily** add-ons by `nights * roomsRequired`, while **non-daily** add-ons are charged once flat.
  - `update-reservation.tsx` (lines 323–329) multiplies **both** daily and non-daily add-ons by `roomsRequired` (`selectedAddons.reduce(...) * roomsRequired`), producing a different price for the same booking during modification vs initial checkout.
  - `booking-success/[reference]/page.tsx` (line 153) displays `` `${formatCurrency(bookingData.basePriceAtBooking)} x ${bookingData.numNights} nights` `` even though `basePriceAtBooking` is already the multiplied room total (not per-night rate).
  - GST (`0.18`) is hardcoded independently in 4 separate files instead of a shared pricing helper.
- **What to test:** Single-night vs multi-night, single-room vs multi-room, daily vs flat add-ons, 0 add-ons, 18% tax calculation, and parity across booking drawer, checkout, reservation update, and confirmation receipt.

### 2. Booking Creation & Server Action Integrity (Priority: High)
- **Files:** `app/_lib/booking-actions.ts` (`createBookingAction`), `app/_lib/data-service.ts` (`createBooking`, `bookingExist`), `app/_components/checkout/checkout.tsx`
- **What's untested / observed risks:**
  - `createBookingAction` accepts client-computed `basePriceAtBooking`, `addOnsAtBooking`, `totalPriceAtBooking`, and `roomsCount` without recomputing from DB prices.
  - Missing `fullName`/`email`/`check_in`/`check_out` causes `createBookingAction` to silently return `undefined` (no error feedback to user).
  - `numAdults > 10` throws an error, while `sanitizeCheckoutQuery` in `app/checkout/page.tsx` allows up to `20` adults — checkout can let 11–20 adults reach submission and crash into `app/error.tsx`.
  - `numKids` is omitted from `ReservationData` and `checkoutData` in `app/_components/checkout/checkout.tsx` (lines 48–66, 292–307), while `updateReservation` and `ReservationProp` include `numKids`.
  - `guestId` is hardcoded to `null` even for logged-in users.
  - `booking_code` collision handling (`bookingExist` check) is commented out in `app/_lib/booking-actions.ts`.
  - Duplicate/missing `reference` handling on `app/booking-success/[reference]/page.tsx` (`notFound()` path).
- **What to test:** Required field rejection, `numAdults` boundary (`10` vs `11` vs `20`), `GM-XXXXXX` code format, DB error propagation, redirect to `/booking-success/[reference]`, and `notFound()` when reference is missing.

### 3. Availability Checks & Guest Distribution (Priority: High)
- **Files:** `app/_lib/data-service.ts` (`getProperties2`, `getRoomTypes2`, `checkAvailability`, `checkAvailabilityByProperty`, `getCheckoutRoom`, `existingBookedRooms`), `app/checkout/page.tsx` (`distributeGuestsInRooms`), `app/_components/account/update-reservation.tsx` (`handleCheckAvailability`)
- **What's untested / observed risks:**
  - `distributeGuestsInRooms` edge cases: `max_kids === 0 && kids > 0` returns `null`, `max_adults <= 0` returns `null`, `adults < kidRoomsReq` returns `null`, uneven division with `Math.ceil`.
  - `checkAvailability` enforces `children > adults * 2`, while `distributeGuestsInRooms` enforces a different capacity formula (`adults < Math.ceil(kids / max_kids)`).
  - **Status mismatch:** `existingBookedRooms` (`app/_lib/data-service.ts` line 215) filters `.eq("status", "CONFIRMED")` (uppercase), whereas `createBookingAction` inserts `status = "unconfirmed"` (lowercase).
  - **Stale capacity check:** In `app/_components/account/update-reservation.tsx` (lines 259–299), `roomsRequired` is only recalculated when `availabilityStatus === "success"`, so `handleCheckAvailability` compares `availableRoomsCount` against the *previous* `roomsRequired` when the guest count increases.
  - `getProperties2` and `getCheckoutRoom` return `[]` / `null` on RPC error rather than surfacing an error boundary state; `getRoomTypes2` returns `undefined` on error, which will crash `roomTypes.find(...)` in `app/_components/property-detail/rooms-list.tsx`.
- **What to test:** All `distributeGuestsInRooms` boundary matrices, adult-to-child ratio enforcement, date overlap boundaries (adjacent check-out/check-in days), RPC error handling, and increasing guest count during reservation modification.

### 4. Reservation Updates & Deletion (Priority: High)
- **Files:** `app/_lib/booking-actions.ts` (`deleteReservationAction`, `updateReservation`), `app/account/reservations/page.tsx`, `app/_components/account/reservations-list.tsx`, `app/_components/account/reservation-card.tsx`, `app/_components/account/update-reservation.tsx`
- **What's untested / observed risks:**
  - **Cache revalidation typo:** `deleteReservationAction` calls `revalidatePath("/account/reservation")` (singular) instead of `revalidatePath("/account/reservations")` (plural) (`app/_lib/booking-actions.ts:99`).
  - **Inconsistent error shape:** `updateReservation` returns `{ success: false, message }` when unauthenticated (`app/_lib/booking-actions.ts:127`) vs `{ success: false, error }` on DB/exception failure (`lines 139, 152`).
  - Ownership scoping uses `.eq("email", user.email)` rather than a user ID foreign key; `app/account/reservations/page.tsx` reads `user?.user_metadata?.email` instead of `user?.email`.
  - Optimistic removal in `reservations-list.tsx` shows `toast.error` on failure, and `update-reservation.tsx` closes the sheet (`onCancel()`) even when the update fails.
  - `checkBookingStatus` in `reservation-card.tsx` relies on client local time (`isToday`, `isTomorrow`, `isPast`, `isFuture`).
- **What to test:** Unauthenticated rejection, cross-user deletion/update isolation, `revalidatePath("/account/reservations")` call, error toast vs success toast behavior, and `checkBookingStatus` transitions (past bookings show `Book Again`, future bookings show `Cancel` and `Update`).

### 5. Auth Flows & Route Protection Proxy (Priority: Medium)
- **Files:** `proxy.ts`, `app/_lib/supabase-middleware.ts` (`updateSession`), `app/_lib/auth.ts` (`handleLogin`, `handleRegister`, `handleUpdate`, `handlePasswordChange`, `handleLogout`), `components/login-form.tsx`, `components/signup-form.tsx`, `app/_components/account/update-user.tsx`, `app/_components/account/update-password.tsx`
- **What's untested / observed risks:**
  - `handleUpdate` (`app/_lib/auth.ts` lines 91–108) uses `if (newEmail && newEmail !== user.email) { ... } else if (newName) { ... }`, so changing both email and full name in one submission silently skips the name update.
  - `app/_components/account/update-user.tsx` displays `state?.error` but never renders `state?.message` on successful profile update.
  - `handleRegister` checks `data.user.identities.length === 0` to detect duplicate emails and enforces `password.length >= 8`, whereas `handlePasswordChange` has no minimum password length check.
  - `proxy.ts` / `updateSession` redirect matrix: unauthenticated `/account*` -> `/login`; authenticated `/login` or `/register` -> `/account`; public routes pass through.
- **What to test:** Login success/failure/missing fields, registration validation & duplicate email detection, simultaneous email+name update behavior, password change sign-out + redirect message, and `updateSession` redirect rules.

### 6. Date Validation & URL Canonicalization (Priority: Medium)
- **Files:** `app/_utils/validation.ts` (`isStrictISODate`, `getValidDates`), `app/checkout/page.tsx` (`sanitizeCheckoutQuery`, `buildCheckoutUrl`), `app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`
- **What's untested:**
  - Non-ISO dates (`"2026/05/01"`, `"05-01-2026"`, `"invalid"`), impossible calendar dates (`"2026-02-31"`), past `checkIn`, `checkOut <= checkIn`, missing params.
  - `adults`/`kids` clamping (`-5`, `0`, `NaN`, `"abc"`, `99`).
  - Canonical redirect firing when query params are missing, reordered, or contain unexpected keys, and **not** infinitely looping on valid canonical URLs.
- **What to test:** Exhaustive parameterized unit tests for `isStrictISODate`, `getValidDates`, `sanitizeCheckoutQuery`, and `buildCheckoutUrl` with a frozen clock.

---

*Testing analysis: 2026-12-28*
