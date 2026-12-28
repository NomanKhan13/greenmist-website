# Onboarding Summary — GreenMist Website

**Date:** 2026-12-28
**Command:** `/gsd-onboard`
**Mode:** Brownfield (existing codebase, no prior `.planning/` or ADR/PRD/SPEC docs)

## What Was Generated

### Codebase Map (`.planning/codebase/` — 1,400 lines)
| Document | Lines | Focus |
|----------|-------|-------|
| [STACK.md](file:///c:/Nomans-local/greenmist-website/.planning/codebase/STACK.md) | 165 | Next.js 16.1.3, React 19.2.3, TypeScript 5.9.3, Tailwind v4, shadcn, pnpm |
| [INTEGRATIONS.md](file:///c:/Nomans-local/greenmist-website/.planning/codebase/INTEGRATIONS.md) | 150 | Supabase SSR/JS, RPCs, Auth, Storage, env var names (values unread) |
| [ARCHITECTURE.md](file:///c:/Nomans-local/greenmist-website/.planning/codebase/ARCHITECTURE.md) | 235 | App Router SSR/client boundaries, `proxy.ts`, route & data flow |
| [STRUCTURE.md](file:///c:/Nomans-local/greenmist-website/.planning/codebase/STRUCTURE.md) | 202 | Directory layout across `app/`, `components/`, `lib/`, `public/` |
| [CONVENTIONS.md](file:///c:/Nomans-local/greenmist-website/.planning/codebase/CONVENTIONS.md) | 158 | Naming, TS strictness, styling tokens, error handling, commit style |
| [TESTING.md](file:///c:/Nomans-local/greenmist-website/.planning/codebase/TESTING.md) | 145 | 0 test files / no runner; verification commands & critical gaps |
| [CONCERNS.md](file:///c:/Nomans-local/greenmist-website/.planning/codebase/CONCERNS.md) | 345 | Prioritized tech debt, bugs, security risks, ~49 MB asset payload, SEO |

### Planning Setup (`.planning/`)
- [PROJECT.md](file:///c:/Nomans-local/greenmist-website/.planning/PROJECT.md) — Project context, brownfield summary, Milestone 1 scope & decisions
- [config.json](file:///c:/Nomans-local/greenmist-website/.planning/config.json) — Workflow config (`auto_commit: false`, Vitest/Playwright planned)
- [REQUIREMENTS.md](file:///c:/Nomans-local/greenmist-website/.planning/REQUIREMENTS.md) — 36 scoped requirements across 6 areas
- [ROADMAP.md](file:///c:/Nomans-local/greenmist-website/.planning/ROADMAP.md) — 6-phase roadmap prioritizing build blockers, High bugs, and security
- [STATE.md](file:///c:/Nomans-local/greenmist-website/.planning/STATE.md) — Current project state & next action

### Skipped Steps
- **`/gsd-ingest-docs`:** No ADR, PRD, SPEC, RFC, or `docs/` files found in repository (only `README.md`).
- **Git commit:** Skipped per user choice; pre-existing unstaged changes in `next.config.ts` and `pnpm-workspace.yaml` were left untouched.

## Top Findings to Act On First

1. **Build blockers:** Illegal non-route exports in `checkout/page.tsx`, `booking-success/[reference]/page.tsx`, and `account/reservations/page.tsx`; client import of `data-service.ts` pulling in `next/headers`; missing `<Suspense>` around `useSearchParams()`.
2. **High-severity booking bugs:** Dropped `numKids`/`add_ons` on create, `revalidatePath("/account/reservation")` typo, status casing mismatch (`"unconfirmed"` vs `"CONFIRMED"`), stale `roomsCount` + `null` kid-policy pass-through in `UpdateReservation`, flat add-on pricing mismatch, and profile update dropping `full_name` when email changes.
3. **High-severity security risks:** Client-controlled pricing/totals & `.update(payload)` mass assignment in `booking-actions.ts`, non-atomic availability checks, public PII lookup risk on `/booking-success/[reference]` with non-crypto 6-char codes, and unversioned Supabase RLS/RPCs.
4. **Asset & test gaps:** ~49 MB of uncompressed images in `public/` (including ~10 MB unused hero images) and 0 automated tests.

## Next Command

Start Phase 1 planning with:
- `/gsd-plan-phase 1` — Create executable plan for **Build Blockers & Core Data Integrity**
- Or `/gsd-discuss-phase 1` — Align on module layout/naming decisions first
