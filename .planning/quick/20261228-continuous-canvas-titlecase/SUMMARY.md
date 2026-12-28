---
slug: continuous-canvas-titlecase
date: 2026-12-28
status: complete
files_modified:
  - app/_components/experience-perks-band.tsx
  - app/_components/social-proof.tsx
---

# Quick Task — Continuous Dark Canvas & Title Case

## Changes
1. **`app/_components/experience-perks-band.tsx`**
   - Replaced `bg-stone-50/70 dark:bg-[#121312]` with `bg-background` so all three homepage sections share one continuous base dark canvas.
   - Added a faint container-width hairline divider (`border-t border-border/60 dark:border-white/[0.06]`) inside the `max-w-7xl` container above the section.
   - Updated heading to Title Case: `"Curated Moments Beyond the Suite."`.
2. **`app/_components/social-proof.tsx`**
   - Added matching faint container-width hairline divider (`border-t border-border/60 dark:border-white/[0.06]`) inside the `max-w-7xl` container above the section.
