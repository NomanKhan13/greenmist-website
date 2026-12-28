---
phase: 01-build-blockers-core-data-integrity
plan: 02
status: complete
subsystem: data-access-and-actions
tags: [server-only, action-result, eslint, typescript]
requires: [01-01]
provides:
  - server-only isolated app/_lib/data-service.ts
  - standardized ActionResult<T> contracts in app/_lib/booking-actions.ts
  - checkRemainingRoomsAction server action replacing client data-service import
affects:
  - app/_lib/data-service.ts
  - app/_lib/booking-actions.ts
  - app/_lib/auth.ts
  - app/_components/account/update-reservation.tsx
  - app/_components/account/reservations-list.tsx
  - app/_components/checkout/checkout.tsx
tech-stack:
  added: [server-only@0.0.1 (already installed prior to execution)]
  patterns: [server-only boundary enforcement, ActionResult<T> discriminated union]
key-files:
  created: []
  modified:
    - app/_lib/data-service.ts
    - app/_lib/booking-actions.ts
    - app/_lib/auth.ts
    - app/_components/account/update-reservation.tsx
    - app/_components/account/reservations-list.tsx
    - app/_components/checkout/checkout.tsx
decisions:
  - Kept server-only already present in package.json/pnpm-lock.yaml without re-running pnpm add.
  - Preserved all Phase 2 behavior (revalidatePath typo BUG-02, status casing BUG-03, UpdateReservation stale roomsCount BUG-04, pricing math BUG-05/BUG-08, John Doe defaults BUG-07).
  - Kept auth.ts return shapes unchanged while adding local AuthActionState type for prevState.
  - Did not run git commit per auto_commit: false in .planning/config.json.
metrics:
  completed: "2026-12-28"
  tasks: 2
  commits: 0
---

# Phase 01 Plan 02: Server-Only Isolation & ActionResult Standardization Summary

Isolated `app/_lib/data-service.ts` behind `import "server-only";`, standardized `ActionResult<T>` contracts across `data-service.ts` and `booking-actions.ts`, decoupled the last client import of `data-service.ts`, and cleared all 5 pre-existing ESLint `no-explicit-any` errors.

## Changes Completed

### Task 1: Isolate `app/_lib/data-service.ts`
- Confirmed `server-only` (`^0.0.1`) is already installed in `package.json` (did not re-run `pnpm add server-only`).
- Added `import "server-only";` as the first line of `app/_lib/data-service.ts`.
- Removed unused `import { createClient } from "./supabase-server";` import (eliminating `next/headers` coupling).
- Imported `MAX_CHILDREN_PER_ADULT` from `./constants` and replaced the literal `2` in `checkAvailability`.
- Updated `bookingExist` to log and return `null` on Supabase `error`.
- Standardized `createBooking` to return `Promise<ActionResult<ReservationData & { id?: string }>>`.
- Standardized `existingBookedRooms` to return `Promise<ActionResult<number>>` (keeping `"CONFIRMED"` status filter unchanged).

### Task 2: Standardize `booking-actions.ts`, Update Callers, and Clear ESLint Errors
- `app/_lib/booking-actions.ts`:
  - Removed unused `bookingExist` import and unused `booking` destructuring.
  - Imported `ActionResult` from `./types` and `MAX_BOOKING_ADULTS` from `./constants`.
  - Added exported `checkRemainingRoomsAction(dates, roomTypeId): Promise<ActionResult<number>>` delegating to `existingBookedRooms`.
  - Standardized `createBookingAction` to `Promise<ActionResult<never>>`, replacing silent `return;` and raw `throw` with `{ ok: false, error }`, using `MAX_BOOKING_ADULTS`, and preserving `redirect()` on success.
  - Standardized `deleteReservationAction` to `Promise<ActionResult<void>>` (keeping `revalidatePath(\`/account/reservation\`)` typo unchanged per `BUG-02` scope).
  - Standardized `updateReservation` to `Promise<ActionResult<void>>` and replaced `catch (error: any)` with `catch (error: unknown)`.
- `app/_components/account/update-reservation.tsx`:
  - Removed `existingBookedRooms` import from `@/app/_lib/data-service` and imported `checkRemainingRoomsAction` from `@/app/_lib/booking-actions`.
  - Updated `handleCheckAvailability` to handle `!res.ok` by setting `availabilityStatus("error")`, using `res.data` on success (preserving existing `roomsRequired` logic).
  - Updated `handleConfirmChanges` to check `result.ok` and display `result.error` on failure.
- `app/_components/account/reservations-list.tsx`:
  - Updated `handleCancel` to check `!result.ok` instead of `!result.success`.
- `app/_components/checkout/checkout.tsx`:
  - Imported `toast` from `"sonner"`.
  - Replaced `<form action={createBookingWithData}>` with `<form action={handleSubmit}>` invoking `createBookingAction(checkoutData)` and displaying `toast.error(result.error)` when `result && !result.ok` (no `try/catch`, preserving Next.js `redirect()`).
- `app/_lib/auth.ts`:
  - Added local `type AuthActionState = { success: boolean; error?: string; message?: string } | null;` and typed `prevState: AuthActionState` on `handleLogin`, `handleRegister`, `handleUpdate`, and `handlePasswordChange` without altering return shapes.

## Verification

- `pnpm exec tsc --noEmit`: **Exit 0** (0 errors)
- `pnpm lint`: **Exit 0** (0 errors, 19 warnings — down from 5 errors, 23 warnings)
- `"use client"` scan for `data-service` imports across `app/` and `components/`: **0 matches**
- `app/_lib/data-service.ts` line 1: `import "server-only";`
- No Plan 01-03 files modified; no Phase 2 bugs altered; no git commit run (`auto_commit: false`).

## Deviations from Plan

- `server-only` (`^0.0.1`) was already installed in `package.json` and `pnpm-lock.yaml` prior to execution, so `pnpm add server-only` was skipped as instructed.

## Known Stubs

None introduced by this plan.

## Self-Check: PASSED

- All 6 modified files exist and pass TypeScript typechecking and ESLint with zero errors.
