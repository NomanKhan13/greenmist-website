---
phase: 01-build-blockers-core-data-integrity
reviewed: 2026-12-28T10:48:00Z
depth: standard
files_reviewed: 26
files_reviewed_list:
  - app/_lib/constants.ts
  - app/_lib/types.ts
  - app/_utils/booking.ts
  - app/_utils/format.ts
  - app/_components/booking-summary/row-primitives.tsx
  - app/(auth)/login/page.tsx
  - app/_components/account/reservation-card.tsx
  - app/_components/account/reservations-list.tsx
  - app/_components/account/update-reservation.tsx
  - app/_components/booking-drawer/booking-drawer.tsx
  - app/_components/booking-drawer/use-drawer-info.ts
  - app/_components/checkout/checkout.tsx
  - app/_components/hero.tsx
  - app/_components/property-detail/property-rooms.tsx
  - app/_components/property-detail/room-card.tsx
  - app/_components/property-detail/rooms-list.tsx
  - app/_components/property-types/property-list.tsx
  - app/_lib/auth.ts
  - app/_lib/booking-actions.ts
  - app/_lib/data-service.ts
  - app/account/reservations/page.tsx
  - app/booking-success/[reference]/page.tsx
  - app/checkout/page.tsx
  - app/stays/[propertySlug]/page.tsx
  - app/stays/page.tsx
  - package.json
findings:
  critical: 1
  warning: 6
  info: 6
  total: 13
status: fixed
---

# Phase 01: Code Review Report

**Reviewed:** 2026-12-28T10:48:00Z
**Depth:** standard
**Files Reviewed:** 26
**Status:** fixed

## Summary

Reviewed all 5 new modules and 21 modified source files for Phase 1 (`01-build-blockers-core-data-integrity`) against `.planning/REQUIREMENTS.md` (`ARCH-01`–`ARCH-05`) and cross-referenced callers, `useSearchParams()` boundaries, non-route App Router exports, `server-only` boundaries, `npx tsc --noEmit` (0 errors), and `pnpm exec eslint` (0 errors, 13 warnings).

**Overall Assessment — Phase 1 Refactor Health:**
- **Zero breaking regressions** introduced by the `ARCH-01`–`ARCH-05` extractions:
  - No non-route exports remain in any `app/**/page.tsx`, `layout.tsx`, or `route.ts`.
  - No stale imports of `@/app/checkout/page`, `@/app/booking-success/[reference]/page`, `@/app/account/reservations/page`, or `@/app/stays/page` remain.
  - All 7 importers of `app/_lib/data-service.ts` are Server Components or Server Actions — `import "server-only"` is clean.
  - Every `useSearchParams()` consumer (`LoginForm`, `BookingStrip`, `ReservationCard`, `UpdateReservation`, `RoomCard`/`useRoomSelection`, `BookingSheet`/`useDrawerInfo`, `BookingBar`) is rendered inside a `<Suspense>` boundary.
  - `params: Promise<{ propertySlug: string }>` is properly typed and awaited in `app/stays/[propertySlug]/page.tsx:34-37`.
- **Actionable Phase 1 defects/gaps found:** 1 Critical (pre-existing UTC date-shift carried into the new `checkRemainingRoomsAction` contract), 6 Warnings (new action input validation, swallowed `ActionResult.error`, missing pending/error handling in the new checkout `handleSubmit` wrapper, incomplete `ARCH-05` standardization, leaked `error.message`, extracted utility edge cases), and 6 Info items (13 ESLint unused warnings, hardcoded labels/fallbacks, minor primitive polish).

---

## Narrative Findings (AI reviewer)

### Critical Issues

#### CR-01: UTC timezone off-by-one date shift on `checkRemainingRoomsAction` / `existingBookedRooms` boundary

**File:** `app/_components/account/update-reservation.tsx:229-232` & `app/_lib/data-service.ts:212-213`
**Origin:** Pre-existing date serialization carried into the newly introduced Phase 1 Server Action (`checkRemainingRoomsAction`).
**Issue:** `dateFrom` and `dateTo` are local-timezone `Date` objects anchored to `startOfDay(new Date())` (`update-reservation.tsx:135`). Calling `.toISOString()` converts midnight IST (`2026-12-30T00:00:00+05:30`) to UTC (`2026-12-29T18:30:00.000Z`). `existingBookedRooms` then takes `.split("T")[0]`, extracting `"2026-12-29"` — **one day earlier** than the guest selected for every user in IST / any UTC+ timezone. Because this application targets Munnar, Kerala (INR / `en-IN`), availability checks in `UpdateReservation` query the wrong date range against Supabase.
(Other server call sites such as `app/checkout/page.tsx:29-30` and `app/stays/page.tsx:48-49` avoid this by formatting with `date-fns` `format(date, "yyyy-MM-dd")`.)

**Fix:** Pass calendar-date strings (`yyyy-MM-dd`) instead of UTC ISO timestamps and validate them inside `checkRemainingRoomsAction`:
```ts
// app/_components/account/update-reservation.tsx
const res = await checkRemainingRoomsAction(
  {
    dateFrom: format(dateFrom, "yyyy-MM-dd"),
    dateTo: format(dateTo, "yyyy-MM-dd"),
  },
  roomId,
);
```
```ts
// app/_lib/data-service.ts
// Accept strict YYYY-MM-DD strings (after validating format) instead of splitting ISO timestamps.
const cleanCheckIn = dates.dateFrom.slice(0, 10);
const cleanCheckOut = dates.dateTo.slice(0, 10);
```

---

### Warnings

#### WR-01: New `checkRemainingRoomsAction` lacks input validation and `try/catch` guard

**File:** `app/_lib/booking-actions.ts:10-18` (and `app/_lib/data-service.ts:204-213`)
**Origin:** Phase 1 (`ARCH-02` / `ARCH-05`) — newly created Server Action.
**Issue:** Exported `"use server"` actions are public HTTP POST endpoints. `checkRemainingRoomsAction` checks only `if (!roomTypeId)` and forwards `dates` unvalidated to `existingBookedRooms`. If a caller omits `dates`, sends non-string `dateFrom`/`dateTo`, passes invalid date strings, or passes `dateFrom >= dateTo`, `dates.dateFrom.split("T")[0]` (`data-service.ts:212`) throws an uncaught `TypeError` (HTTP 500) instead of returning `{ ok: false, error }`, breaking the `ARCH-05` contract.

**Fix:** Validate shape, strict `YYYY-MM-DD` format, and date ordering (and optionally wrap in `try/catch`) before querying:
```ts
export async function checkRemainingRoomsAction(
  dates: { dateFrom: string; dateTo: string },
  roomTypeId: string | null | undefined,
): Promise<ActionResult<number>> {
  if (!roomTypeId || typeof roomTypeId !== "string") {
    return { ok: false, error: "Room type ID is required." };
  }
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  if (
    !dates ||
    typeof dates.dateFrom !== "string" ||
    typeof dates.dateTo !== "string" ||
    !isoDate.test(dates.dateFrom) ||
    !isoDate.test(dates.dateTo) ||
    dates.dateTo <= dates.dateFrom
  ) {
    return { ok: false, error: "Valid check-in and check-out dates are required." };
  }
  try {
    return await existingBookedRooms(dates, roomTypeId);
  } catch {
    return { ok: false, error: "Failed to check room availability." };
  }
}
```

#### WR-02: `UpdateReservation` discards `res.error` and masks API failures as "unavailable"

**File:** `app/_components/account/update-reservation.tsx:234-237` (UI at lines `427-435`)
**Origin:** Phase 1 (`ARCH-02` / `ARCH-05`) — new error branch added during migration.
**Issue:** When `checkRemainingRoomsAction` returns `{ ok: false, error }`, the handler drops `res.error` and sets `availabilityStatus` to `"error"`, which always renders `"Sorry, these dates are unavailable for your group."`. A missing `roomTypeId`, DB outage, or network error silently tells the guest the property is sold out instead of surfacing the error.

**Fix:** Surface the real error separately (e.g., via `toast.error(res.error)` and/or an error message state distinct from `"unavailable"`):
```ts
if (!res.ok) {
  toast.error(res.error || "Could not verify availability. Please try again.");
  setAvailabilityStatus("idle");
  return;
}
```

#### WR-03: New `handleSubmit` wrapper in `CheckoutSummaryCard` lacks pending/disabled state and thrown-error handling

**File:** `app/_components/checkout/checkout.tsx:288-293, 428-447`
**Origin:** Phase 1 (`ARCH-05`) — refactored `<form action={createBookingWithData}>` to `<form action={handleSubmit}>` without adding transition state or error boundary handling.
**Issue:**
1. The `<Button type="submit">` has no `disabled` / pending state (`useTransition` or `useFormStatus`), so clicking twice while `createBookingAction` is in flight submits duplicate bookings. (Lack of disabled state existed pre-Phase 1, and remains unguarded in the new wrapper.)
2. If `createBookingAction` throws unexpectedly (e.g. network drop or server exception), `handleSubmit` has no `try/catch`, resulting in an unhandled rejection with no error toast. Note: when catching around a Server Action that calls `redirect()`, call `unstable_rethrow(err)` from `next/navigation` so `NEXT_REDIRECT` is never swallowed.

**Fix:**
```tsx
import { unstable_rethrow } from "next/navigation";
import { useTransition } from "react";

const [isPending, startTransition] = useTransition();

function handleSubmit() {
  startTransition(async () => {
    try {
      const result = await createBookingAction(checkoutData);
      if (result && !result.ok) {
        toast.error(result.error);
      }
    } catch (error) {
      unstable_rethrow(error);
      toast.error("Something went wrong while creating your booking.");
    }
  });
}
// <Button type="submit" disabled={isPending} ...>
//   {isPending ? "Securing Stay..." : "Secure Your Stay"}
// </Button>
```

#### WR-04: Incomplete `ARCH-05` return-shape standardization; `getRoomTypes2` can crash `RoomsList`

**File:** `app/_lib/data-service.ts:49-63, 187-202`, `app/_components/property-detail/rooms-list.tsx:35`, `app/_lib/auth.ts:19-23`
**Origin:** Phase 1 (`ARCH-05` partial completion).
**Issue:** While `createBooking`, `existingBookedRooms`, and `booking-actions.ts` now return `ActionResult<T>`, the rest of the layer remains inconsistent:
- `data-service.ts` mixes 4 return styles: `ActionResult<T>` (`createBooking`, `existingBookedRooms`), `data | null` (`bookingExist` — updated in Phase 1 to return `null` on error, causing DB outages to render 404 on `/booking-success/[reference]`; `getCheckoutRoom`), `[]` (`getProperties2`), `undefined` on error (`getRoomTypes2`), and `throw new Error(...)` (`getProperties`, `getPropertyDetails`, `getRoomTypes`, `getRoomDetails`, `getAddOns`, `checkAvailability`, `checkAvailabilityByProperty`).
- Specifically, `getRoomTypes2` (`data-service.ts:61-62`) does `if (error) console.error(error); else return data;`, returning `undefined` on Supabase error. In `rooms-list.tsx:35`, `roomTypes.find(...)` immediately throws `TypeError: Cannot read properties of undefined (reading 'find')`.
- `auth.ts` defines a separate `AuthActionState = { success: boolean; error?: string; message?: string } | null` instead of `ActionResult<T>`.

**Fix:** Return `[]` or throw in `getRoomTypes2` (or migrate remaining `data-service.ts` functions to `ActionResult<T>` / consistent throwing semantics for RSCs), and guard `rooms-list.tsx`:
```ts
// app/_lib/data-service.ts
if (error) {
  console.error("Failed to load available rooms:", error);
  throw new Error("Failed to load available rooms");
}
return data ?? [];
```
Consider migrating `auth.ts` + `login-form.tsx` / `signup-form.tsx` / `update-user.tsx` / `update-password.tsx` to `ActionResult` as a follow-up so server actions have one contract across the repo.

#### WR-05: `updateReservation` returns raw `error.message` to clients in `catch` block

**File:** `app/_lib/booking-actions.ts:167-174`
**Origin:** Phase 1 (`ARCH-05` error-handling update).
**Issue:** While Phase 1 correctly changed `catch (error: any)` to `catch (error: unknown)`, returning `error instanceof Error ? error.message : "An unexpected error occurred."` leaks internal runtime/Supabase/network error messages directly to client UI toasts (unlike line 157, which returns a safe generic message).

**Fix:**
```ts
} catch (error: unknown) {
  console.error("Action error:", error);
  return {
    ok: false,
    error: "An unexpected error occurred. Please try again.",
  };
}
```

#### WR-06: Edge-case flaws in extracted `app/_utils/booking.ts`

**File:** `app/_utils/booking.ts:8-58`
**Origin:** Pre-existing logic relocated verbatim during Phase 1 (`ARCH-01`).
**Issue:**
1. Line 47: `query.addons?.split(",") ?? []` produces `[""]` when `?addons=` is an empty string.
2. Lines 38-41: `Number(query.adults) || DEFAULT_ADULTS` turns `?adults=0` into `2` (falsy `0` falls through to default) instead of clamping to `1`.
3. Lines 38-45, 55: Non-integer floats (`?adults=2.5`, `?kids=1.5`, `?roomCount=1.5`) and negative `roomCount` (`?roomCount=-3`) are not normalized with `Math.trunc` or clamped.
4. Lines 8-27: `distributeGuestsInRooms(0, 0, 2, 1)` returns `0` instead of `null`; negative `adults`/`kids` are not rejected.

**Fix:** Guard inputs before math/clamping (especially ahead of `TEST-01`):
```ts
export function distributeGuestsInRooms(
  adults: number,
  kids: number,
  max_adults: number,
  max_kids: number,
) {
  if (adults <= 0 || kids < 0 || max_adults <= 0 || max_kids < 0) return null;
  if (max_kids === 0 && kids > 0) return null;
  const adultRoomsReq = Math.ceil(adults / max_adults);
  const kidRoomsReq = max_kids > 0 ? Math.ceil(kids / max_kids) : 0;
  if (adults < kidRoomsReq) return null;
  return Math.max(adultRoomsReq, kidRoomsReq);
}

// In sanitizeCheckoutQuery:
const parsedAdults = Number(query.adults);
const adults = Number.isFinite(parsedAdults)
  ? Math.min(MAX_ADULTS_QUERY, Math.max(1, Math.trunc(parsedAdults)))
  : DEFAULT_ADULTS;
const parsedKids = Number(query.kids);
const kids = Number.isFinite(parsedKids)
  ? Math.min(MAX_KIDS_QUERY, Math.max(0, Math.trunc(parsedKids)))
  : DEFAULT_KIDS;
const parsedRoomCount = Number(query.roomCount);
const roomCount = Number.isFinite(parsedRoomCount)
  ? Math.max(1, Math.trunc(parsedRoomCount))
  : 1;
const addons = query.addons ? query.addons.split(",").filter(Boolean) : [];
```

---

### Info

#### IN-01: Unused imports, constants, variables, and props (13 ESLint warnings)

Left behind by Phase 1 extractions across 6 reviewed files:
- `app/_components/account/update-reservation.tsx:42-47` — unused `Field`, `FieldContent`, `FieldDescription`, `FieldGroup`, `FieldLabel`, `FieldTitle`
- `app/_components/booking-drawer/use-drawer-info.ts:9, 42` — unused `customAlphabet` import and unused `newUrl` variable
- `app/_components/checkout/checkout.tsx:10, 31` — unused `Home04Icon` import and unused `SUPABASE_IMG_BASE_URL` constant
- `app/stays/page.tsx:10` — unused `GreenMistLoaderMini` import
- `app/_components/property-detail/room-card.tsx:13` — unused `index` prop
- `app/_components/property-detail/rooms-list.tsx:10` — unused `propertySlug` prop

**Fix:** Remove the unused imports/variables/props (or prefix intentionally unused parameters with `_`).

#### IN-02: Hardcoded `"Taxes & Fees (18%)"` labels and guest default fallbacks

**Files:**
- `app/_components/booking-drawer/booking-drawer.tsx:239`
- `app/_components/account/update-reservation.tsx:577`
- `app/_components/checkout/checkout.tsx:406`
- `app/booking-success/[reference]/page.tsx:161`
- `app/_components/booking-drawer/booking-drawer.tsx:43-44` (`|| 2`, `|| 0` instead of `DEFAULT_ADULTS`, `DEFAULT_KIDS`)
- `app/_components/booking-strip/booking-strip.tsx:40-41` (`|| 2`, `|| 0` — cross-referenced, untouched in Phase 1)

**Issue:** All numeric tax calculations now use `TAX_RATE`, but the display strings remain hardcoded to `"18%"`. If `TAX_RATE` changes, UI copy drifts from the computed amount.

**Fix:** Render ``label={`Taxes & Fees (${Math.round(TAX_RATE * 100)}%)`}`` and import `DEFAULT_ADULTS` / `DEFAULT_KIDS` from `@/app/_lib/constants`.

#### IN-03: Minor polish in new `app/_components/booking-summary/row-primitives.tsx`

**File:** `app/_components/booking-summary/row-primitives.tsx:1, 8, 19, 35, 54`
**Issue:**
- Line 1: `IconSvgElement` is a type-only import (`import { HugeiconsIcon, type IconSvgElement }`).
- Line 19: uses raw template string instead of `cn()` from `@/lib/utils`.
- Line 54: `{isPlus ? "+ " : ""} {value}` emits an extra leading space when `isPlus` is `false`.
- Lines 8 & 35: defaults force callers in `booking-drawer.tsx` and `update-reservation.tsx` to repeat `labelClassName="text-xs"` and `labelClassName="text-sm text-muted-foreground font-medium"` across 12 call sites.

**Fix:** Use `import type`, `cn()`, `{isPlus ? "+ " : ""}{value}`, and optionally add a `variant` prop or align defaults to the majority usage.

#### IN-04: Minor `AuthActionState` inconsistency in `app/_lib/auth.ts`

**File:** `app/_lib/auth.ts:19-23, 25-172`
**Issue:** `handleUpdate` (`auth.ts:129`) returns `error: ""` on success, while `handleRegister` (`auth.ts:82`) omits `error`. Action return types are not explicitly annotated as `Promise<AuthActionState>`.

**Fix:** Annotate explicit return types on `handleLogin`, `handleRegister`, `handleUpdate`, and `handlePasswordChange`, and omit `error` on success (or align with `ActionResult<T>` per `WR-04`).

#### IN-05: Dead hidden input in `CheckoutSummaryCard`

**File:** `app/_components/checkout/checkout.tsx:429-433`
**Issue:** `<input type="hidden" name="userDetailsStr" value={JSON.stringify(userDetails)} />` is never read by `handleSubmit` or `createBookingAction`, and serializes PII into the DOM.

**Fix:** Remove the unused hidden input.

#### IN-06: `ReservationProp.add_ons` typed as non-nullable array

**File:** `app/_lib/types.ts:77`
**Issue:** `add_ons` is typed as `{ id: string; isDailyPricing: boolean; price: number }[]`, though the DB column may be `null` (already guarded at runtime via `reservation?.add_ons || []` in `update-reservation.tsx:161`).

**Fix:** Type as `{ id: string; isDailyPricing: boolean; price: number }[] | null` (and reconcile element type with `BUG-01`).

---

## Known / Deferred to Later Phases

The following issues were observed in the reviewed files but are **pre-existing** and already tracked on the roadmap (not counted above):

- **Phase 2 (`BUG-01`–`BUG-09`):**
  - `BUG-01`: `numKids` and `add_ons` omitted from `ReservationData` and checkout payload (`app/_lib/types.ts:48-66`, `app/_components/checkout/checkout.tsx:273-287`).
  - `BUG-02`: `revalidatePath('/account/reservation')` typo (`app/_lib/booking-actions.ts:116`).
  - `BUG-03`: Status casing mismatch `"unconfirmed"` (`app/_lib/booking-actions.ts:55`) vs `"CONFIRMED"` (`app/_lib/data-service.ts:230`).
  - `BUG-04`: `UpdateReservation` uses stale `roomsCount` before confirmation and treats `Number(null) === 0` as available (`app/_components/account/update-reservation.tsx:210-217, 249`).
  - `BUG-05`: Flat-fee add-ons multiplied by `roomsRequired` in `update-reservation.tsx:283-289`, unlike `booking-drawer` / `checkout`.
  - `BUG-06`: `handleUpdate` uses `else if` so changing email + name skips name update (`app/_lib/auth.ts:108-125`); `account/reservations/page.tsx:13` reads `user?.user_metadata?.email` instead of `user?.email`.
  - `BUG-07`: Hardcoded `John Doe` / `testuser101@gmail.com` defaults and `https://placehold.net/default.svg` fallback (`app/_components/checkout/checkout.tsx:48-53, 300`, `app/_components/property-detail/room-card.tsx:54`).
  - `BUG-08`: `/booking-success/[reference]` renders `basePriceAtBooking` as per-night rate and premature `"Reservation Confirmed"` / `"Amount Paid"` copy (`app/booking-success/[reference]/page.tsx:58, 148, 169`).
  - `BUG-09`: `UpdateReservation` calls `onCancel()` even on `!result.ok` (`app/_components/account/update-reservation.tsx:318`), `hasModifications` ignores add-on edits (`164-169`), `String(query?.["room"])` yields `"undefined"` (`app/stays/[propertySlug]/page.tsx:51-53`), `update-reservation.tsx` passes client `today` as `updatedAt`.
- **Phase 3 (`SEC-01`–`SEC-08`):**
  - `SEC-01`–`SEC-03`: Client-supplied prices/nights/room counts in `createBookingAction` & `updateReservation`, `.update(payload)` mass assignment (`app/_lib/booking-actions.ts:149`), non-atomic booking/availability queries.
  - `SEC-04`: `nanoid/non-secure` 6-char booking code (`app/_lib/booking-actions.ts:34-38`) and `select("*")` on `/booking-success/[reference]` (`app/_lib/data-service.ts:190`).
  - `SEC-05`: Ownership checks filter by mutable `user.email` instead of `auth.users(id)` (`app/_lib/booking-actions.ts:106, 150`); missing explicit auth redirect in `app/account/reservations/page.tsx`.
  - `SEC-06`: Missing 8-char check in `handlePasswordChange` (`app/_lib/auth.ts:135-172`); PII/debug `console.log` calls in `app/_lib/auth.ts` and `app/_lib/data-service.ts`.
  - `SEC-07`–`SEC-08`: Security headers, DB constraints, and generated Supabase types.
- **Phase 5 (`PERF-01`–`PERF-04`, `SEO-01`):**
  - `PERF-04`: Accidental `await` inside `Promise.all` in `app/account/reservations/page.tsx:39-42` and `app/_components/property-detail/rooms-list.tsx:24-32`; missing `sizes` on `fill` images (`room-card.tsx`, `checkout.tsx`, `booking-success`).
  - `SEO-01`: `"Munnar, kerala"` capitalization & bare `/stays` redirect (`app/stays/page.tsx:54-63`).
- **Phase 6 (`FEAT-01`–`FEAT-04`):**
  - Hard-delete cancellation in `deleteReservationAction` (`FEAT-02`) and non-functional `Download Receipt` `#` link (`FEAT-04`).

---

## Fix Summary

**Fixed:** 2026-12-28
**Findings addressed:** 13/13 (`CR-01`, `WR-01`–`WR-06`, `IN-01`–`IN-06`)
**Verification:**
- `pnpm exec tsc --noEmit` — exit code 0 (0 errors)
- `pnpm lint` — exit code 0 (0 errors, 6 pre-existing warnings in unrelated/untouched files)
- `pnpm build` — deferred to orchestrator (outside sandbox)
- No git commits created (`auto_commit: false`)
- All "Known / Deferred to Later Phases" items left untouched

| ID | File(s) | Fix Applied |
|----|---------|-------------|
| `CR-01` | `app/_components/account/update-reservation.tsx`, `app/_lib/data-service.ts` | Formatted `dateFrom`/`dateTo` as `yyyy-MM-dd` via `date-fns` `format()` instead of `.toISOString()`; validated string type, `YYYY-MM-DD` pattern, and ordering in `existingBookedRooms` using `.slice(0, 10)`. |
| `WR-01` | `app/_lib/booking-actions.ts`, `app/_lib/data-service.ts` | Added `roomTypeId` string check, `dates` shape + strict `/^\d{4}-\d{2}-\d{2}$/` regex + ordering (`dateTo <= dateFrom`) validation, and `try/catch` wrapper in `checkRemainingRoomsAction` (and matching defensive validation in `existingBookedRooms`). |
| `WR-02` | `app/_components/account/update-reservation.tsx` | Surfaced `res.error` via `toast.error(res.error \|\| "Could not verify availability. Please try again.")`, reset `availabilityStatus` to `"idle"`, and returned early on `!res.ok`. |
| `WR-03` | `app/_components/checkout/checkout.tsx` | Wrapped `createBookingAction` in `useTransition` + `try/catch` with `unstable_rethrow(error)` before `toast.error(...)`; disabled submit button during `isPending` with `"Securing Stay..."` label. |
| `WR-04` | `app/_lib/data-service.ts` | Updated `getRoomTypes2` to `console.error` and `throw new Error("Failed to load available rooms")` on Supabase error, and return `data ?? []`. Left `auth.ts` `ActionResult` migration deferred per scope. |
| `WR-05` | `app/_lib/booking-actions.ts` | Replaced leaked `error.message` in `updateReservation` `catch` block with generic `"An unexpected error occurred. Please try again."`. |
| `WR-06` | `app/_utils/booking.ts` | Added non-positive/negative input guards in `distributeGuestsInRooms`; normalized `adults`, `kids`, `roomCount` with `Number.isFinite` + `Math.trunc` + clamping and filtered empty `addons` tokens in `sanitizeCheckoutQuery`. |
| `IN-01` | `update-reservation.tsx`, `use-drawer-info.ts`, `checkout.tsx`, `app/stays/page.tsx`, `room-card.tsx`, `rooms-list.tsx`, `property-rooms.tsx`, `app/stays/[propertySlug]/page.tsx` | Removed all unused imports/constants/vars (`Field*`, `customAlphabet`, `newUrl`/`pathname`/`usePathname`, `Home04Icon`, `SUPABASE_IMG_BASE_URL`, `GreenMistLoaderMini`), removed unused `index` prop from `RoomCard`/`RoomsList`, and removed unused `propertySlug` prop from `RoomsList`/`PropertyRooms`/caller. |
| `IN-02` | `booking-drawer.tsx`, `update-reservation.tsx`, `checkout.tsx`, `booking-success/[reference]/page.tsx`, `booking-strip.tsx` | Replaced all 4 hardcoded `"Taxes & Fees (18%)"` labels with ``Taxes & Fees (${Math.round(TAX_RATE * 100)}%)``; replaced `\|\| 2` / `\|\| 0` guest fallbacks with `DEFAULT_ADULTS` / `DEFAULT_KIDS` in `booking-drawer.tsx` and `booking-strip.tsx`. |
| `IN-03` | `app/_components/booking-summary/row-primitives.tsx` | Changed `IconSvgElement` to `import type`, used `cn()` from `@/lib/utils`, and removed extra leading space when `isPlus` is `false`. |
| `IN-04` | `app/_lib/auth.ts` | Added explicit `: Promise<AuthActionState>` return types to `handleLogin`, `handleRegister`, `handleUpdate`, and `handlePasswordChange`, and omitted `error: ""` on success in `handleUpdate`. |
| `IN-05` | `app/_components/checkout/checkout.tsx` | Removed dead hidden `userDetailsStr` input from `CheckoutSummaryCard`. |
| `IN-06` | `app/_lib/types.ts` | Updated `ReservationProp.add_ons` to `{ id: string; isDailyPricing: boolean; price: number }[] \| null`. |

---

_Reviewed: 2026-12-28T10:48:00Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
