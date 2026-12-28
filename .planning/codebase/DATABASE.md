# Database Schema Context (Supabase PostgreSQL)

**Captured:** 2026-12-28 (from user-supplied DDL snapshot — reference only, not runnable as-is)

> **Note:** No SQL migrations, RLS policies, indexes, triggers, or RPC function bodies were included in this snapshot. Verify live Supabase definitions before writing migrations in Phase 3.

## Table Overview

| Table | Status in App | Purpose / Notes |
|-------|---------------|-----------------|
| `public.properties` | Active | Retreat properties (`id`, `name`, `slug` UNIQUE, `location`, `description`, `isActive`, `thumbnail`, `highlights` ARRAY, `startsFrom` `real`, `title`) |
| `public.roomType` | Active | Room categories per property (`id`, `property_id` FK → `properties.id`, `slug` UNIQUE, `roomCode`, `category`, `name`, `description`, `idealFor`, `pricePerNight` `real`, `thumbnail`, `imageGallery` ARRAY, `amenities` ARRAY, `bedType`, `bedCount`, `size`, `maxAdults`, `maxKids`, `totalRooms`, `isActive`) |
| `public.rooms` | Unqueried by app | Physical room inventory units (`id`, `slug` UNIQUE, `name`, `type` CHECK `'standard'\|'deluxe'\|'suite'`, `propertyId` FK → `properties.id`, `roomTypeId` FK → `roomType.id`, `isActive`) |
| `public.addOns` | Active | Optional booking add-ons (`id`, `slug`, `name`, `description`, `price` `real`, `isDailyPricing`, `unit`, `isActive`) |
| `public.bookings` | Active | Reservations (`id`, `booking_code` UNIQUE, `property_id` FK → `properties.id`, `room_type_id` FK → `roomType.id`, `guestId` FK → `guests.id`, `email`, `fullName`, `check_in`/`check_out` `timestamptz`, `numNights`, `numAdults`, `numKids`, `roomsCount`, `add_ons` ARRAY, `basePriceAtBooking`/`addOnsAtBooking`/`totalPriceAtBooking` `double precision`, `status` `text`, `isPaid`, `observations`, `createdAt`, `updatedAt`) |
| `public.profiles` | Active | Supabase Auth user profile (`id` PK/FK → `auth.users(id)`, `full_name`, `role` NOT NULL DEFAULT `'customer'`) |
| `public.guests` | Legacy / FK target | Pre-Auth guest table (`id`, `email` UNIQUE, `fullName`, `nationalID`, `nationality`, `countryFlag`, `isVerified`, `pwHash`, `createdAt`, `updatedAt`). Still referenced by `bookings.guestId` FK! |
| `public.settings` | Unqueried by app | Global property config (`minimumStay`, `maximumStay`, `maximumGuests`, `boutiqueName`, `minimumAge`, `checkInTime`, `checkOutTime`, `shuttleFee`) — potential DB source of truth for validation limits |
| `public.cabins` | Legacy / unused | Earlier cabin-rental schema (`cabinCode`, `maxCapacity`, `perNight`, `bed` jsonb, `features`, `facilities`, `amenities`, etc.) — not referenced by app code |

## Schema Relationships

```text
auth.users(id) ◄── public.profiles(id)

public.properties(id)
  ├──◄ public.roomType(property_id)
  ├──◄ public.rooms(propertyId)
  └──◄ public.bookings(property_id)

public.roomType(id)
  ├──◄ public.rooms(roomTypeId)
  └──◄ public.bookings(room_type_id)

public.guests(id) ◄── public.bookings(guestId)   [!] NOT auth.users(id)
```

## Key Schema Risks & Design Findings

1. **`bookings.guestId` references `public.guests(id)`, NOT `auth.users(id)` / `public.profiles(id)`:**
   - Cannot write `auth.uid()` into `bookings.guestId` without violating the FK constraint.
   - Phase 3 must decide: add `user_id uuid REFERENCES auth.users(id)` (recommended non-breaking path) OR migrate/retarget `guestId` to `profiles(id)`/`auth.users(id)` once legacy `guests` is retired.
2. **Unconstrained `bookings.status text`:**
   - No `CHECK` constraint or PostgreSQL enum enforces casing/values, explaining the `"unconfirmed"` vs `"CONFIRMED"` mismatch in app code.
   - Should enforce a `CHECK` constraint or enum (e.g., `'unconfirmed'`, `'confirmed'`, `'checked_in'`, `'checked_out'`, `'cancelled'`).
3. **Floating-point money columns:**
   - `roomType.pricePerNight`, `addOns.price`, `properties.startsFrom`, `settings.shuttleFee` use `real` (`float4`); `bookings.*AtBooking` use `double precision` (`float8`).
   - Prefer `numeric(12,2)` (or integer minor units) for exact monetary calculations in a migration.
4. **Dangerous default on FK `roomType.property_id`:**
   - Defined as `property_id uuid DEFAULT gen_random_uuid()` — should be `NOT NULL` with no default.
5. **Missing `NOT NULL` & `CHECK` constraints on `bookings`:**
   - Core columns (`property_id`, `room_type_id`, `check_in`, `check_out`, `email`, `fullName`, `roomsCount`, `numNights`, `numAdults`, `status`, `isPaid`, `totalPriceAtBooking`) are nullable, with no `CHECK (check_out > check_in)`, `CHECK (numAdults >= 1)`, `CHECK (numKids >= 0)`, or `CHECK (roomsCount >= 1)`.
6. **Date/timezone type:**
   - `bookings.check_in` and `check_out` are `timestamp with time zone` rather than `date` — prone to UTC vs IST (`+05:30`) off-by-one bugs if comparisons mix `startOfDay` and ISO strings.
7. **Inventory source of truth (`roomType.totalRooms` vs `public.rooms`):**
   - Both exist. Verify whether Supabase RPCs (`get_available_properties`, `get_available_rooms`, `get_checkout_room_data`) calculate capacity from `roomType.totalRooms` or count active rows in `public.rooms`.
8. **Unspecified `bookings.add_ons ARRAY` element type:**
   - Confirm in live DB whether `add_ons` is `text[]` (slugs/names), `uuid[]` (IDs), or `jsonb[]` before fixing `BUG-01`.
9. **Mixed naming conventions:**
   - Mixes camelCase (`fullName`, `roomsCount`, `isPaid`, `isActive`, `pricePerNight`, `guestId`) and snake_case (`room_type_id`, `property_id`, `booking_code`, `check_in`, `check_out`, `add_ons`, `full_name`) plus quoted mixed-case table names (`"roomType"`, `"addOns"`). Always double-quote camelCase identifiers in SQL.
10. **Legacy tables (`cabins`, `guests.pwHash`):**
    - `public.guests` contains a `pwHash` column (legacy auth pattern) alongside Supabase Auth `auth.users` / `profiles`. Keep `cabins` and `guests` untouched until dependencies/data are verified, then archive/deprecate carefully.
11. **`public.settings` exists but is unused:**
    - Contains `minimumStay`, `maximumStay`, `maximumGuests`, `minimumAge`, `checkInTime`, `checkOutTime`, `shuttleFee` — can replace hardcoded constants later if populated.

## Open Questions to Verify in Supabase

- [ ] Element type of `bookings.add_ons` (`text[]`, `uuid[]`, etc.)
- [ ] Whether RPCs count inventory from `roomType.totalRooms` or `public.rooms`
- [ ] Live SQL bodies of `get_available_properties`, `get_available_rooms`, `get_checkout_room_data`, `check_rooms_availability`, `available_rooms2`
- [ ] Live RLS policies & grants for `anon` vs `authenticated` on all active tables (especially `bookings` and `profiles`)
- [ ] Whether `public.guests` or `public.cabins` still hold production/historical data
- [ ] Whether `public.settings` is populated and meant to drive booking limits/check-in times
