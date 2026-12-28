# Phase 1 Research — Build Blockers & Core Data Integrity

**Researched:** 2026-12-28
**Requirements:** `ARCH-01`, `ARCH-02`, `ARCH-03`, `ARCH-04`, `ARCH-05`

## Baseline Verification (2026-12-28)

- `pnpm exec next typegen`: **Exit 0** (route types generated successfully)
- `pnpm exec tsc --noEmit`: **Exit 0** (0 TypeScript errors currently, though `app/stays/[propertySlug]/page.tsx` still types `params: { propertySlug: string }` instead of `Promise<{ propertySlug: string }>`)
- `pnpm lint`: **Exit 1** — **5 errors, 23 warnings**:
  - 4 errors in `app/_lib/auth.ts` (lines 19, 35, 75, 120): `@typescript-eslint/no-explicit-any` on `prevState`
  - 1 error in `app/_lib/booking-actions.ts` (line 151): `@typescript-eslint/no-explicit-any` on `catch (error: any)`
- `pnpm build`: Blocked inside the sandbox because `next/font/google` cannot fetch `Figtree`, `Geist`, and `Geist Mono` from `fonts.googleapis.com` without network access. Must be verified outside the sandbox (or with network access) during execution.
- `server-only` package: **Not installed** (`node_modules/server-only` does not exist; not listed in `package.json`).

## Exact Scope Findings

### ARCH-01: Non-route exports inside App Router `page.tsx` files
Scan across all `app/**/page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `template.tsx` found 5 files exporting disallowed symbols:
1. `app/checkout/page.tsx`: `BookingDataProps` (L13), `distributeGuestsInRooms` (L25), `sanitizeCheckoutQuery` (L46), `buildCheckoutUrl` (L71)
2. `app/booking-success/[reference]/page.tsx`: `formatCurrency` (L23)
3. `app/account/reservations/page.tsx`: `ReservationProp` (L5)
4. `app/stays/page.tsx`: `StayOptionsBookingProps` (L14) — bonus catch beyond the 3 pages explicitly named in `REQUIREMENTS.md`

Callers of those exports:
- `sanitizeCheckoutQuery`: `app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`, `app/checkout/page.tsx`
- `distributeGuestsInRooms`: `app/checkout/page.tsx`, `app/_components/property-detail/rooms-list.tsx`, `app/_components/booking-drawer/booking-drawer.tsx`, `app/_components/account/update-reservation.tsx`
- `buildCheckoutUrl`: `app/checkout/page.tsx`
- `BookingDataProps`: `app/checkout/page.tsx`, `app/_components/checkout/checkout.tsx`
- `formatCurrency`: `app/booking-success/[reference]/page.tsx`, `app/_components/checkout/checkout.tsx`, `app/_components/booking-drawer/booking-drawer.tsx` (also duplicated locally in `app/_components/account/update-reservation.tsx:58`)
- `ReservationProp`: `app/account/reservations/page.tsx`, `app/_components/account/reservations-list.tsx`, `app/_components/account/reservation-card.tsx`, `app/_components/account/update-reservation.tsx`
- `StayOptionsBookingProps`: `app/stays/page.tsx`, `app/_components/property-types/property-list.tsx`

### ARCH-02: Server/client boundary coupling
- `app/_lib/data-service.ts:4` imports unused `createClient` from `./supabase-server` (which imports `next/headers`).
- `app/_components/account/update-reservation.tsx:52` (a `"use client"` component) directly imports `existingBookedRooms` from `@/app/_lib/data-service`.
- Adding `import "server-only";` to `app/_lib/data-service.ts` requires installing `server-only` first (`pnpm add server-only` — run unsandboxed on Windows per pnpm rule) and moving the `existingBookedRooms` lookup to a Server Action in `app/_lib/booking-actions.ts`.
- Also note: `data-service.ts:3` imports `ReservationData` from client component `../_components/checkout/checkout` — moving `ReservationData` to `app/_lib/types.ts` removes that awkward server→client type import.

### ARCH-03: Next.js 16 `params` typing & `useSearchParams()` `<Suspense>` boundaries
- Only `app/stays/[propertySlug]/page.tsx:34` has synchronous `params: { propertySlug: string }`. All other dynamic/search pages already type `Promise<...>`.
- All `useSearchParams()` consumers and their render sites:
  - `BookingStrip` (`app/_components/booking-strip/booking-strip.tsx`) and `useBookingSearch`: rendered in `app/_components/hero.tsx`, `app/stays/page.tsx`, `app/_components/property-detail/property-rooms.tsx` — **none** wrapped in `<Suspense>`.
  - `LoginForm` (`components/login-form.tsx`): rendered in `app/(auth)/login/page.tsx` — **not** wrapped in `<Suspense>`.
  - `ReservationCard` (`app/_components/account/reservation-card.tsx`, via `ReservationsList`): rendered in `app/account/reservations/page.tsx` — **not** wrapped in `<Suspense>`.
  - `UpdateReservation` (`app/_components/account/update-reservation.tsx`): rendered in `app/account/reservations/page.tsx` — **not** wrapped in `<Suspense>`.
  - `BookingSheet` (`app/_components/booking-drawer/booking-drawer.tsx`, `use-drawer-info.ts`) and `BookingBar` (`app/_components/booking-bar.tsx`): rendered in `app/_components/property-detail/rooms-list.tsx` inside `<Suspense>` in `property-rooms.tsx` (already wrapped).
  - `useRoomSelection` (`app/_components/property-detail/useRoomSelection.ts`): used in `RoomCard`, rendered inside `RoomsList` inside `<Suspense>` (already wrapped).

### ARCH-04: Shared constants, `formatCurrency`, and `SummaryRow` / `PriceRow`
- `0.18` tax rate is hardcoded in 4 places:
  - `app/_components/checkout/checkout.tsx:29` (`TAXES_RATE = 0.18`)
  - `app/_components/booking-drawer/use-drawer-info.ts:71` (`* 0.18`)
  - `app/_components/account/update-reservation.tsx:332` (`* 0.18`)
  - `app/booking-success/[reference]/page.tsx:53` (`* 0.18`)
- Occupancy / query caps hardcoded in `app/checkout/page.tsx` (`adults`: 1..20 default 2, `kids`: 0..10 default 0), `app/_lib/booking-actions.ts:29` (`numAdults > 10`), `app/_lib/data-service.ts:96` (`children > adults * 2`).
- `formatCurrency` is exported from `app/booking-success/[reference]/page.tsx:23` and duplicated in `app/_components/account/update-reservation.tsx:58`.
- `SummaryRow` and `PriceRow` are duplicated 3 times:
  - `app/_components/checkout/checkout.tsx:474,494` (also imported by `app/booking-success/[reference]/page.tsx`)
  - `app/_components/booking-drawer/booking-drawer.tsx:299,318`
  - `app/_components/account/update-reservation.tsx:122,144`
  - Minor visual diff to preserve with optional class props: `checkout.tsx` uses `text-[11px]` for `SummaryRow` label and `text-sm font-medium` for `PriceRow` label; `booking-drawer.tsx` and `update-reservation.tsx` use `text-xs` for `SummaryRow` label and `text-sm text-muted-foreground font-medium` for `PriceRow` label.

### ARCH-05: Error & return contract standardization
- `app/_lib/booking-actions.ts` currently mixes:
  - `createBookingAction`: silent `return;` on missing fields, `throw new Error(...)` on >10 guests or DB error, `redirect(...)` on success. Bound directly in `checkout.tsx` `<form action={createBookingWithData}>`.
  - `deleteReservationAction`: `{ success: false, error }` / `{ success: true }`.
  - `updateReservation`: mixes `{ success: false, message }` (auth failure) with `{ success: false, error }` (DB/catch failure) and `{ success: true, message }`.
  - Standardizing to `ActionResult<T = void> = { ok: true; data: T } | { ok: false; error: string }` fixes all inconsistency across `booking-actions.ts` and `data-service.ts` mutation/action helpers, and updates the 2 client callers (`reservations-list.tsx`, `update-reservation.tsx`) plus `checkout.tsx`.
- Keep `createBookingAction` compatible with React 19 form submission in `checkout.tsx` by keeping a thin client form handler or wrapper (so `checkout.tsx` compiles cleanly under strict TS and displays no regression while Phase 2 adds field validation).

## Constraints & Guardrails
- **Do NOT mix Phase 2 bugs into Phase 1:** Do not change pricing math (`isDailyPricing === false`), status casing (`"unconfirmed"` vs `"CONFIRMED"`), `revalidatePath("/account/reservation")` typo (`BUG-02`), hardcoded `John Doe` defaults (`BUG-07`), or `UpdateReservation` stale `roomsCount` (`BUG-04`). Preserve exact runtime behavior except where required for `ARCH-01..ARCH-05`.
- **Pre-existing git state:** Clean working tree observed on 2026-12-28 (`git status --short` empty).
