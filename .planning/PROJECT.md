# GreenMist Website

## What This Is

GreenMist is a customer-facing, full-stack luxury retreat booking platform built for properties in Munnar. Guests can browse estates and experiences, check date/guest availability across properties and room types, select add-ons in a booking drawer, complete reservations at checkout, and manage their profile and bookings under `/account`.

## Core Value

Guests must be able to trust every booking step — accurate availability, consistent pricing across drawer/checkout/modification, secure server-enforced reservations, and reliable account management.

## Existing System Context (Brownfield)

- **Codebase map:** `.planning/codebase/` (7 documents + `DATABASE.md` schema context captured `2026-12-28`)
- **Stack:** Next.js `16.1.3` (App Router, `proxy.ts`), React `19.2.3`, TypeScript `5.9.3` (`strict: true`), Tailwind CSS `4.2.2`, shadcn (`radix-maia` / `hugeicons`), Supabase (PostgreSQL + RPCs + Auth + Storage), pnpm `11.22.0`
- **Routes:** `/`, `/stays`, `/stays/[propertySlug]`, `/estate`, `/experiences`, `/checkout`, `/booking-success/[reference]`, `(auth)/login`, `(auth)/register`, `/account`, `/account/reservations`
- **Database schema (from DDL snapshot):** Active tables `properties`, `roomType`, `rooms`, `addOns`, `bookings`, `profiles` (+ unqueried `settings` and legacy `cabins`, `guests`). **Important:** `bookings.guestId` FK references `public.guests(id)` (legacy table with `pwHash`), **not** `auth.users(id)`/`profiles(id)`. See [DATABASE.md](codebase/DATABASE.md) for full details and constraint gaps.
- **No pre-existing ADR/PRD/SPEC docs:** Only `README.md` existed at onboarding.
- **Database migrations:** Not currently versioned in this repository (RLS policies, indexes, triggers, and RPC function bodies live externally in Supabase).

## Milestone 1: Stabilize, Harden & Ship

### Scope

1. **Build Blockers & Core Data Integrity** — Clear Next.js App Router export/import/typing blockers and consolidate shared domain helpers and types.
2. **Booking & Account Correctness Bugs** — Fix High/Medium functional bugs across checkout, reservation modification, cancellation revalidation, and profile updates.
3. **Security Hardening & Atomic Booking RPCs** — Enforce server-side pricing, validation, ownership, atomic availability checks, safe logging, and security headers.
4. **Automated Testing & Verification** — Add Vitest unit tests and Playwright E2E coverage for critical booking/account paths.
5. **Cleanup, Asset Optimization & SEO** — Remove dead/starter code and unused dependencies, optimize ~49 MB of `public/` images, fix `Promise.all` waterfalls, and complete route metadata/sitemap/robots.
6. **Missing Pages & Flows** — Add auth callback/email verification, password reset, soft-cancel workflow, legal/support pages (`/contact`, `/faq`, `/privacy`, `/terms`), and payment/receipt integration.

### Out of Scope (Until Explicitly Scoped)

- Admin dashboard / staff property-management portal
- Multi-currency or multi-region tax engines beyond the existing single-rate structure
- Mobile native apps

## Key Technical Decisions

| Decision | Rationale | Status |
|----------|-----------|--------|
| Stabilize & harden before adding new features | `CONCERNS.md` identifies active build blockers, dropped booking fields, pricing mismatches, and client-controlled Server Action pricing | Active |
| Standardize on `radix-ui`, `@hugeicons/*`, and `cn()` | Matches `components.json` (`radix-maia` / `hugeicons`) and removes redundant dependencies | Planned (Phase 5) |
| Move booking pricing/availability authority to server & Supabase RPCs | Prevents forged totals, mass assignment, and double-booking race conditions | Planned (Phase 3) |
| Do not commit `.planning/` or touch unstaged edits (`next.config.ts`, `pnpm-workspace.yaml`) during onboarding | User explicitly requested leaving working tree changes untouched | Confirmed |

## Constraints & Working Tree Notes

- **Unstaged pre-existing edits at onboarding:** `next.config.ts` (`dangerouslyAllowLocalIP: process.env.NODE_ENV === "development"`) and `pnpm-workspace.yaml` (`allowBuilds` entries for `msw`, `sharp`, `unrs-resolver`).
- **Environment variables:** Never commit or inspect secret values in `.env.local`. Code references are documented by name only in `.planning/codebase/INTEGRATIONS.md`.
- **Supabase RPC & schema coordination:** Phase 3 changes involving `bookings.guestId` vs `auth.users(id)` (`user_id` column or FK retargeting), `bookings.status` constraint, money column types (`real`/`double precision` → `numeric`), `check_in`/`check_out` timezone semantics, `get_available_properties`, `get_available_rooms`, `get_checkout_room_data`, and new atomic booking RPCs require access to the Supabase SQL editor/CLI or migration workflow.
- **Legacy schema tables:** Do not drop `public.cabins` or `public.guests` until historical data and FK references are confirmed (per accidental-data-loss prevention).

---
*Initialized via `/gsd-onboard` on 2026-12-28*
