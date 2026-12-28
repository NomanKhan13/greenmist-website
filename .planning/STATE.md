# Project State

**Project:** greenmist-website
**Current Milestone:** 1 — Stabilize, Harden & Ship
**Active Phase:** 2 — Booking & Account Correctness Bugs
**Status:** Phases 1–1.7 Complete (ready to plan Phase 2; uncommitted changes per `auto_commit: false`)
**Last Updated:** 2026-12-28

## Progress

| Phase | Name | Status |
|-------|------|--------|
| 1 | Build Blockers & Core Data Integrity | Complete (Verified 5/5) |
| 1.1 | Homepage UI/UX Polish *(Inserted)* | Complete (browser QA pending Chrome debugging) |
| 1.2 | Stays Page Symmetry & Wayfinding *(Inserted)* | Complete |
| 1.3 | Property Detail Symmetry *(Inserted)* | Complete |
| 1.4 | Booking Sheet Symmetry *(Inserted)* | Complete |
| 1.5 | Checkout Page Symmetry *(Inserted)* | Complete |
| 1.6 | Confirmation & Auth Symmetry *(Inserted)* | Complete |
| 1.7 | Account & Modify Sheet Symmetry *(Inserted)* | Complete |
| 2 | Booking & Account Correctness Bugs | Pending |
| 3 | Security Hardening & Atomic Booking RPCs | Pending |
| 4 | Automated Testing & CI Verification | Pending |
| 5 | Dead Code Cleanup, Assets & SEO | Pending |
| 6 | Missing Pages & Auth/Payment Flows | Pending |

## Completed Milestones / Steps

- **2026-12-28:** Executed Phase 1.7 (`/gsd-execute-phase 1.7`) → completed `01.7-01` & `01.7-02` across 13 files (Account layout/logout, Profile & Password cards with eye toggles & Verified email, Upcoming/Past sorted Reservations with totals & metadata, Modify Reservation sheet with multi-room math clarity, contextual availability, collapsible add-ons, price delta & botanical CTA). Verified `tsc --noEmit` (0), `pnpm lint` (0 errors), `pnpm build` (0; 12/12 routes).

- **2026-12-28:** Executed Phase 1.6 (`/gsd-execute-phase 1.6`) → completed `01.6-01-PLAN.md` (confirmation copy/CTAs/copy-ref button, framed Login & Register cards with password toggles & demo fill bar, header Account active pill). Verified `tsc --noEmit` (0), `pnpm lint` (0 errors), `pnpm build` (0; 12/12 routes), and live `/login` & `/register` SSR probes.

- **2026-12-28:** Executed Phase 1.4 (`/gsd-execute-phase 1.4`) → completed `01.4-01-PLAN.md` and audited live Supabase `addOns` flags (`Munnar Sightseeing` flagged for DB review). Verified `tsc --noEmit` (0), `pnpm lint` (0 errors), `pnpm build` (0; 12/12 routes).

- **2026-12-28:** Executed Phase 1.3 (`/gsd-execute-phase 1.3`) → completed `01.3-01-PLAN.md` plus fixed `header.tsx` hero-route check (`pathname.startsWith("/stays/")` for live slugs without `greenmist-` prefix). Verified `tsc --noEmit` (0), `pnpm lint` (0 errors), `pnpm build` (0; 12/12 routes), and live SSR ascending price sorting across all 3 retreat detail routes.

- **2026-12-28:** Completed quick task `stays-card-micro-polish` (`/gsd-quick`) → tightened Stays card title scale with `text-balance`, sharpened resting `"Select Stay →"` border/tint in dark & light modes, and improved `"ROOMS AVAILABLE"` spacing & contrast.

- **2026-12-28:** Executed Phase 1.2 (`/gsd-execute-phase 1.2`) → completed `01.2-01-PLAN.md`, recorded `01.2-SUMMARY.md`. Verified `tsc --noEmit` (0), `pnpm lint` (0 errors), `pnpm build` (0; 12/12 routes), and canonical `/stays` SSR probe.

- **2026-12-28:** Completed quick task `continuous-canvas-titlecase` (`/gsd-quick`) → unified Experience band onto base `bg-background`, added container-width `border-t` hairlines inside `max-w-7xl` above Experience and Testimonials, and updated heading to `"Curated Moments Beyond the Suite."`.

- **2026-12-28:** Completed quick task `final-homepage-polish` (`/gsd-quick`) → restored dark/charcoal/dark section rhythm, unified H2 scale & eyebrows across all 3 homepage sections, deepened hero radial scrim, bumped direct-booking perks contrast to 70%, hid zero-kids count in guest selector (plus removed stray `console.log`), and added scrolled sticky header `"Book a Stay"` CTA.

- **2026-12-28:** Completed quick task `cleanup-dividers-move-perks` (`/gsd-quick`) → removed competing horizontal dividers in retreat cards, above Compare CTA, and around Experience band; moved muted-icon Book Direct perks directly under Compare All Retreats; separated Experience band via subtle surface shift (`dark:bg-[#121312]`).

- **2026-12-28:** Completed quick task `remove-static-property-data` (`/gsd-quick`) → removed hardcoded property descriptions, highlight tags (`getCardMeta`), and `RETREAT_OPTIONS`; wrapped `getProperties` in React `cache()` and wired `PropertyHighlights`, `Hero`/`BookingStrip`, and `Footer` directly to Supabase.

- **2026-12-28:** Completed quick task `unbox-homepage-editorial` (`/gsd-quick`) → removed resting container borders from homepage retreat cards, experience icons, testimonials, and rating pill; replaced mid-sentence truncated card descriptions with concise 2-line copy; removed stray `console.log`. Recorded in `.planning/quick/20261228-unbox-homepage-editorial/`.

- **2026-12-28:** Executed Phase 1.1 (`/gsd-execute-phase 1.1`) → completed `01.1-01` & `01.1-02`, recorded `01.1-SUMMARY.md`. Verified `tsc --noEmit` (0), `pnpm lint` (0 errors, 4 pre-existing warnings), `pnpm build` (0; 12/12 routes), live HTTP 200 on all 3 retreat slugs + `/stays`, SSR content probe, and `sharp` crop previews for `gm-hill-webp.webp`. Interactive Chrome QA blocked (`DevToolsActivePort` not enabled).

- **2026-12-28:** Planned Phase 1.1 (`/gsd-plan-phase`) → created `01.1-RESEARCH.md`, `01.1-01-PLAN.md`, `01.1-02-PLAN.md` under `.planning/phases/01.1-homepage-ui-ux-polish/`. Audited homepage, header, mobile menu, hero, booking bar, `/stays` canonical redirect, retreat cards (`gm-hill-webp.webp` watermark + `formatter` `.00` decimals), testimonials, and footer. No app source files modified yet.

- **2026-12-28:** Executed & verified Phase 1 (`/gsd-execute-phase 1`) → completed Plans `01-01`, `01-02`, and `01-03` (`auto_commit: false`, no commits created). Verified `next typegen` (0), `tsc --noEmit` (0), `pnpm lint` (0 errors, 19 warnings), and `pnpm build` (0; 12/12 pages generated). `01-VERIFICATION.md`: **PASSED (5/5)**.
- **2026-12-28:** Planned Phase 1 (`/gsd-plan-phase 1`) → created `01-RESEARCH.md`, `01-01-PLAN.md`, `01-02-PLAN.md`, `01-03-PLAN.md` under `.planning/phases/01-build-blockers-core-data-integrity/`. Verified baseline: `next typegen` & `tsc --noEmit` exit 0; `eslint` has 5 `@typescript-eslint/no-explicit-any` errors (4 in `auth.ts`, 1 in `booking-actions.ts`); `server-only` is not yet installed; `next build` requires network for Google Fonts.
- **2026-12-28:** Updated planning context with Supabase PostgreSQL DDL snapshot → added [DATABASE.md](codebase/DATABASE.md) and updated `PROJECT.md`, `REQUIREMENTS.md`, `ROADMAP.md`, `INTEGRATIONS.md`. Key catch: `bookings.guestId` references legacy `public.guests(id)`, not `auth.users(id)`/`profiles(id)`.
- **2026-12-28:** Completed `/gsd-onboard`:
  - Mapped full codebase into `.planning/codebase/` (7 documents, 1,400 lines total).
  - Verified no pre-existing ADR/PRD/SPEC/RFC planning docs exist (skipped `/gsd-ingest-docs`).
  - Initialized `.planning/PROJECT.md`, `.planning/config.json`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, and `.planning/onboarding/SUMMARY.md`.

## Open Context / Blockers

- **Uncommitted Phase 1 changes:** `auto_commit: false` in `.planning/config.json`, so all Phase 1 edits are ready in the working tree for review/commit.
- **Sandbox network note:** `pnpm build` requires network access outside the sandbox for `next/font/google`.
- **Supabase external state:** Table DDL snapshot captured in [DATABASE.md](codebase/DATABASE.md). RLS policies, indexes, triggers, `bookings.add_ons` element type, `roomType.totalRooms` vs `public.rooms` source-of-truth, and RPC SQL bodies still need to be inspected/exported from Supabase before Phase 3.
- **Schema FK gotcha:** `bookings.guestId` references legacy `public.guests(id)` (which has `pwHash`), not `auth.users(id)`/`profiles(id)` — must use a new `user_id` column or migrate the FK in Phase 3.
- **Legacy tables:** `public.cabins` and `public.guests` are unused by app auth/UI (keep untouched until data/FK audit). `public.settings` exists but is unqueried (potential source for stay/guest limits).
- **No automated tests yet:** Phase 4 introduces Vitest and Playwright.

## Next Recommended Action

Run `/gsd-plan-phase 2` (or review and commit Phase 1 changes first).
