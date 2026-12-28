---
slug: stays-card-micro-polish
date: 2026-12-28
status: complete
files_modified:
  - app/_components/property-types/property-card.tsx
---

# Quick Task — Stays Property Card Micro-Polish

## Changes (`app/_components/property-types/property-card.tsx`)
1. **Card title wrapping:** Adjusted retreat heading from `text-3xl lg:text-4xl` to `text-2xl sm:text-3xl lg:text-[2rem] leading-tight text-balance`.
2. **Crisper resting button state:** Sharpened resting `"Select Stay →"` visibility to `border-foreground/25 bg-foreground/[0.02]` (light) and `dark:border-white/25 dark:bg-white/[0.03]` (dark), preserving `bg-primary text-primary-foreground border-primary` hover fill.
3. **Rooms available spacing & contrast:** Increased gap above `"Select Stay →"` to `mb-2.5` (10px) and bumped contrast to `text-foreground/75 dark:text-white/75`.
