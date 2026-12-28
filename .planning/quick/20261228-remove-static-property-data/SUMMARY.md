---
slug: remove-static-property-data
date: 2026-12-28
status: complete
files_modified:
  - app/_lib/data-service.ts
  - app/_lib/constants.ts
  - app/_components/property-highlights.tsx
  - app/_components/hero.tsx
  - app/_components/booking-strip/booking-strip.tsx
  - app/_components/footer.tsx
---

# Quick Task — Remove Static Property Data Duplicating Backend

## Removed Static Data
1. `getCardMeta()` in `app/_components/property-highlights.tsx`:
   - Removed hardcoded 2-line descriptions for Tea Garden, Hill, and Valley retreats (now renders `stay.description` straight from Supabase).
   - Removed hardcoded highlight tags (`Infinity Pool`, `Tea Views`, `Private Firepit`, `Sunset Ridge`, `Forest Stream`, `Secluded`) (now renders `stay.highlights.slice(0, 2)` straight from Supabase).
2. `RetreatOption` & `RETREAT_OPTIONS` in `app/_lib/constants.ts`:
   - Removed hardcoded retreat slugs, full names, and short names.
   - `Hero` (`BookingStrip` Retreat dropdown) and `Footer` (`RETREATS` links) now read directly from `getProperties()`, wrapped in React `cache()` in `app/_lib/data-service.ts` so Supabase is queried once per request.
