---
phase: 01-build-blockers-core-data-integrity
status: in_progress
started: 2026-12-28
updated: 2026-12-28
tests_total: 6
tests_passed: 0
tests_failed: 0
tests_skipped: 0
---

# Phase 01 UAT — Build Blockers & Core Data Integrity

**Phase Goal:** Make production `next build` and TypeScript strictness rock-solid, establish clean server/client boundaries with shared domain types/helpers, and verify zero runtime regressions across core booking and account routes after Phase 1 + review fixes.

**Automated baseline (already passed):** `next typegen` (0), `tsc --noEmit` (0), `pnpm lint` (0 errors, 6 pre-existing warnings), `pnpm build` (0; 12/12 pages), `01-VERIFICATION.md` (5/5 PASS), `01-REVIEW.md` (`status: fixed`).

## Tests

| # | Test | Covers | Result | Notes |
|---|------|--------|--------|-------|
| 1 | Home (`/`) renders BookingStrip cleanly and searches to `/stays` | ARCH-03 | Pending | |
| 2 | `/stays` → `/stays/[propertySlug]` loads rooms & opens Booking Drawer with INR formatting and `Taxes & Fees (18%)` | ARCH-01, ARCH-03, ARCH-04 | Pending | |
| 3 | Checkout (`/checkout`) renders shared `SummaryRow`/`PriceRow`, disables submit with `"Securing Stay..."` pending state, and redirects to `/booking-success/[reference]` | ARCH-01, ARCH-04, ARCH-05, WR-03 | Pending | |
| 4 | Booking confirmation (`/booking-success/[reference]`) renders summary & price breakdown cleanly | ARCH-01, ARCH-04 | Pending | |
| 5 | Login (`/login`) & Reservations (`/account/reservations`) → **Update** sheet checks availability using local calendar dates (no IST off-by-one shift) and surfaces real error toast on failure | ARCH-02, ARCH-03, ARCH-05, CR-01, WR-02 | Pending | |
| 6 | Cancel reservation returns clean success/error toast via standardized `ActionResult` | ARCH-05 | Pending | |

---
*Note: Expected pre-existing Phase 2 items (do not treat as Phase 1 regressions unless worse than before): `John Doe` checkout defaults, `placehold.net` fallback, `revalidatePath('/account/reservation')` typo on cancel, flat-fee add-on multiplier in Update sheet, premature "Reservation Confirmed"/"Amount Paid" copy on `/booking-success/[reference]`, and `UpdateReservation` closing on error.*
