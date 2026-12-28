# Project State

**Project:** greenmist-website
**Current Milestone:** 1 — Stabilize, Harden & Ship
**Active Phase:** None (ready to start Phase 1)
**Status:** Onboarded & Initialized
**Last Updated:** 2026-12-28

## Progress

| Phase | Name | Status |
|-------|------|--------|
| 1 | Build Blockers & Core Data Integrity | Pending |
| 2 | Booking & Account Correctness Bugs | Pending |
| 3 | Security Hardening & Atomic Booking RPCs | Pending |
| 4 | Automated Testing & CI Verification | Pending |
| 5 | Dead Code Cleanup, Assets & SEO | Pending |
| 6 | Missing Pages & Auth/Payment Flows | Pending |

## Completed Milestones / Steps

- **2026-12-28:** Updated planning context with Supabase PostgreSQL DDL snapshot → added [DATABASE.md](codebase/DATABASE.md) and updated `PROJECT.md`, `REQUIREMENTS.md`, `ROADMAP.md`, `INTEGRATIONS.md`. Key catch: `bookings.guestId` references legacy `public.guests(id)`, not `auth.users(id)`/`profiles(id)`.
- **2026-12-28:** Completed `/gsd-onboard`:
  - Mapped full codebase into `.planning/codebase/` (7 documents, 1,400 lines total).
  - Verified no pre-existing ADR/PRD/SPEC/RFC planning docs exist (skipped `/gsd-ingest-docs`).
  - Initialized `.planning/PROJECT.md`, `.planning/config.json`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, and `.planning/onboarding/SUMMARY.md`.

## Open Context / Blockers

- **Pre-existing unstaged git edits (untouched):** `next.config.ts` and `pnpm-workspace.yaml`.
- **Supabase external state:** Table DDL snapshot captured in [DATABASE.md](codebase/DATABASE.md). RLS policies, indexes, triggers, `bookings.add_ons` element type, `roomType.totalRooms` vs `public.rooms` source-of-truth, and RPC SQL bodies still need to be inspected/exported from Supabase before Phase 3.
- **Schema FK gotcha:** `bookings.guestId` references legacy `public.guests(id)` (which has `pwHash`), not `auth.users(id)`/`profiles(id)` — must use a new `user_id` column or migrate the FK in Phase 3.
- **Legacy tables:** `public.cabins` and `public.guests` are unused by app auth/UI (keep untouched until data/FK audit). `public.settings` exists but is unqueried (potential source for stay/guest limits).
- **No automated tests yet:** Phase 4 introduces Vitest and Playwright.

## Next Recommended Action

Run `/gsd-plan-phase 1` (or `/gsd-discuss-phase 1` first if you want to confirm file layout preferences for `app/_utils/` and `app/_lib/types.ts`).
