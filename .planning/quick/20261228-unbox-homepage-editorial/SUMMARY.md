---
slug: unbox-homepage-editorial
date: 2026-12-28
status: complete
files_modified:
  - app/_components/property-highlights.tsx
  - app/_components/property-highlights-shimmer.tsx
  - app/_components/experience-perks-band.tsx
  - app/_components/social-proof.tsx
---

# Quick Task Summary — Unbox Homepage Editorial Luxury

**Date:** 2026-12-28
**Commits:** None (`auto_commit: false`)

## Changes
1. **`app/_components/property-highlights.tsx` & `property-highlights-shimmer.tsx`**
   - Removed 4-sided resting card borders, boxed surface backgrounds, and inner padding offsets.
   - Kept full-card clickability (`<Link>`) with flush alignment (`p-2.5 -m-2.5`), soft hover wash (`hover:bg-foreground/[0.025] dark:hover:bg-white/[0.03]`), subtle image zoom (preserving `gm-hill-webp.webp` watermark crop), brighter `"View Details ->"` hover state, and aligned price/footer rows (`flex flex-col h-full`, `grow`, `mt-auto`).
   - Replaced `line-clamp-2` ellipsis truncation on long Supabase prose with concise, self-contained ~15-word descriptions ending naturally with a period (falling back to `stay.description` for any unexpected slug).
   - Removed stray `console.log("PropertyHighlights stays", stays)`.
   - Matched `PropertyHighlightsSkeleton` to the unboxed layout.
2. **`app/_components/experience-perks-band.tsx`**
   - Removed the square framed icon boxes around the 4 experience items and rendered clean unboxed `20px` icons (`strokeWidth={1.4}`) directly above each title.
3. **`app/_components/social-proof.tsx`**
   - Removed the 4-sided card borders around all 3 testimonials and switched to an open editorial 3-column layout separated by thin vertical hairlines on desktop (`lg:divide-x`) and clean horizontal hairlines on mobile (`divide-y`).
   - Removed the pill/capsule border around `"4.9 ★ from 180+ verified stays"`, rendering it as understated inline text aligned with the section header.
4. **Interactive controls preserved**
   - Bordered/contained treatments remain strictly on the hero booking bar, `"Search Stays"` (`#1B4D3E`) button, and outlined `"Compare All Retreats"` button.

## Verification
- `pnpm exec tsc --noEmit`: exit 0 (0 errors)
- `pnpm lint`: exit 0 (0 errors; only 4 pre-existing unrelated warnings)
- `pnpm build`: exit 0 (12/12 routes generated cleanly in 575.2ms)
