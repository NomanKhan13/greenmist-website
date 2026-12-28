---
slug: cleanup-dividers-move-perks
date: 2026-12-28
status: complete
files_modified:
  - app/_components/property-highlights.tsx
  - app/_components/property-highlights-shimmer.tsx
  - app/_components/experience-perks-band.tsx
---

# Quick Task — Clean Up Stacked Dividers & Move Book Direct Perks

## Changes
1. **`app/_components/property-highlights.tsx` & `property-highlights-shimmer.tsx`**
   - Removed the horizontal divider line between each card's description and `"Starting from"` price row while keeping price rows aligned (`flex flex-col h-full`, `grow`, `mt-auto`).
   - Removed the horizontal divider line above `"Compare All Retreats"` and pulled the CTA closer to the grid (`mt-10`).
   - Moved the 3 Book Direct perks (`Best Rate Guaranteed`, `Complimentary Breakfast`, `Flexible Cancellation`) directly below `"Compare All Retreats"` as a single centered, borderless wrapping row using muted monochrome icons (`text-foreground/60`).
2. **`app/_components/experience-perks-band.tsx`**
   - Removed the full-bleed horizontal border (`border-y`) separating Stays, Experience, and Testimonials.
   - Removed the `"BOOK DIRECT"` strip, its top divider line, and unused icon imports.
   - Replaced borders with generous vertical padding (`py-20 md:py-28`) and a subtle surface shift (`bg-stone-50/70 dark:bg-[#121312]`).
