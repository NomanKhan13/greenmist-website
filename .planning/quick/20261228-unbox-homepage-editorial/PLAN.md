---
slug: unbox-homepage-editorial
date: 2026-12-28
status: in-progress
files_modified:
  - app/_components/property-highlights.tsx
  - app/_components/property-highlights-shimmer.tsx
  - app/_components/experience-perks-band.tsx
  - app/_components/social-proof.tsx
---

Remove redundant container borders on the GreenMist homepage (retreat cards, experience icons, testimonials, and rating pill) to restore a quiet, editorial luxury aesthetic while keeping bordered containers strictly for interactive controls.

## Tasks
1. Unbox the 3 retreat cards + skeleton, remove stray `console.log`, keep full-card hover wash (`hover:bg-white/[0.03]`), aligned price/footer rows, and replace truncated DB prose with concise self-contained 2-line copy (~15 words ending with a period).
2. Remove square icon frames in `experience-perks-band.tsx` and render clean 20px icons directly above titles.
3. Unbox the 3 testimonials in `social-proof.tsx` into an open 3-column layout separated by thin vertical hairline dividers (`lg:divide-x`) and remove the pill border around `"4.9 ★ from 180+ verified stays"`.
4. Verify `tsc --noEmit`, `pnpm lint`, and `pnpm build`.
