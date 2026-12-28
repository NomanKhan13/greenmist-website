---
phase: 01-build-blockers-core-data-integrity
plan: 01
subsystem: architecture
tags: [next-app-router, types, constants, utils, refactor]
status: complete
requires: []
provides:
  - app/_lib/constants.ts (TAX_RATE, occupancy and query caps)
  - app/_lib/types.ts (ActionResult, AddOnProps, BookingDataProps, ReservationData, ReservationProp, RoomDetails, StayOptionsBookingProps)
  - app/_utils/format.ts (formatCurrency)
  - app/_utils/booking.ts (distributeGuestsInRooms, sanitizeCheckoutQuery, buildCheckoutUrl)
  - app/_components/booking-summary/row-primitives.tsx (SummaryRow, PriceRow)
affects:
  - Phase 1 Wave 2 plans (01-02, 01-03)
  - Phase 2 bug fixes
key-files:
  created:
    - app/_lib/constants.ts
    - app/_lib/types.ts
    - app/_utils/format.ts
    - app/_utils/booking.ts
    - app/_components/booking-summary/row-primitives.tsx
  modified:
    - app/checkout/page.tsx
    - app/booking-success/[reference]/page.tsx
    - app/account/reservations/page.tsx
    - app/stays/page.tsx
    - app/stays/[propertySlug]/page.tsx
    - app/_components/checkout/checkout.tsx
    - app/_components/booking-drawer/booking-drawer.tsx
    - app/_components/booking-drawer/use-drawer-info.ts
    - app/_components/property-detail/rooms-list.tsx
    - app/_components/property-detail/room-card.tsx
    - app/_components/property-types/property-list.tsx
    - app/_components/account/reservations-list.tsx
    - app/_components/account/reservation-card.tsx
    - app/_components/account/update-reservation.tsx
    - app/_lib/data-service.ts
    - app/_lib/booking-actions.ts
decisions:
  - Added optional `labelClassName` prop to `SummaryRow` and `PriceRow` (defaulting to checkout styling `text-[11px]` / `text-sm font-medium`) so `booking-drawer.tsx` and `update-reservation.tsx` preserve their exact prior visual classes (`text-xs` / `text-sm text-muted-foreground font-medium`).
  - Left `app/stays/[propertySlug]/page.tsx` `params` typing untouched for Plan 01-03 and updated only `ReservationData` import lines in `data-service.ts` and `booking-actions.ts` so `tsc --noEmit` stays green.
requirements: [ARCH-01, ARCH-04]
commits: 0
notes: No git commits created (`auto_commit: false` in `.planning/config.json`).
---

# Phase 1 Plan 01: Shared Modules & Illegal Route Export Removal Summary

Eliminated all non-route exports from App Router `page.tsx` files (`ARCH-01`) and consolidated shared domain types, tax/occupancy constants, `formatCurrency`, booking URL/query/occupancy helpers, and `SummaryRow`/`PriceRow` primitives into dedicated modules (`ARCH-04`) with zero runtime or visual changes.

## What Was Done

### Task 1: Created 5 shared modules
- `app/_lib/constants.ts`: `TAX_RATE`, `DEFAULT_ADULTS`, `DEFAULT_KIDS`, `MAX_ADULTS_QUERY`, `MAX_KIDS_QUERY`, `MAX_BOOKING_ADULTS`, `MAX_CHILDREN_PER_ADULT`.
- `app/_lib/types.ts`: `ActionResult<T>`, `AddOnProps`, `RoomDetails`, `BookingDataProps`, `ReservationData`, `ReservationProp`, `StayOptionsBookingProps`.
- `app/_utils/format.ts`: `formatCurrency`.
- `app/_utils/booking.ts`: `distributeGuestsInRooms`, `sanitizeCheckoutQuery`, `buildCheckoutUrl` (using constants from `app/_lib/constants.ts`).
- `app/_components/booking-summary/row-primitives.tsx`: `SummaryRow`, `PriceRow` with optional `labelClassName` preserving exact checkout vs. drawer/update styling.

### Task 2: Removed non-route exports & updated all 16 consumers
- Removed non-route exports from `app/checkout/page.tsx`, `app/booking-success/[reference]/page.tsx`, `app/account/reservations/page.tsx`, and `app/stays/page.tsx`.
- Updated `app/stays/[propertySlug]/page.tsx` (`sanitizeCheckoutQuery` import only).
- Removed duplicate `TAXES_RATE`/`0.18`, `formatCurrency`, `SummaryRow`, `PriceRow`, `ReservationData`, `AddOnProps`, and `RoomDetails` definitions from components and wired imports to the shared modules.
- Updated only the `ReservationData` type import line in `app/_lib/data-service.ts` and `app/_lib/booking-actions.ts` to `./types`.
- Passed `labelClassName="text-xs"` (`SummaryRow`) and `labelClassName="text-sm text-muted-foreground font-medium"` (`PriceRow`) in `booking-drawer.tsx` and `update-reservation.tsx`.

## Verification

- `pnpm exec tsc --noEmit` — **Exit 0** (warning only: sandbox `EPERM` reading `C:\Users\noman\.npmrc`).
- Non-default `export` scan across all `app/**/page.tsx` — **0 matches**.
- `0.18` literal scan across `app`, `components`, `lib` — **1 match** (`app/_lib/constants.ts:1`).
- Definitions scan for `formatCurrency`, `SummaryRow`, `PriceRow` — **1 definition each**.
- Remaining imports from `checkout/page`, `booking-success`, `account/reservations/page`, `stays/page`, `checkout/checkout`, `booking-drawer/booking-drawer`, `property-detail/rooms-list` — only the legitimate default component imports (`CheckoutPage` and `BookingSheet`).

## Deviations from Plan

None — plan executed exactly as written (no git commits per `auto_commit: false`).

## Self-Check: PASSED

All 5 created files exist, all 16 modified files updated cleanly, and TypeScript + grep verification checks passed.
