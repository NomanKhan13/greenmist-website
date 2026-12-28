---
slug: final-homepage-polish
date: 2026-12-28
status: complete
files_modified:
  - app/_components/landing-section-header.tsx
  - app/_components/property-highlights.tsx
  - app/_components/property-highlights-shimmer.tsx
  - app/_components/experience-perks-band.tsx
  - app/_components/social-proof.tsx
  - app/_components/hero.tsx
  - app/_components/booking-strip/guest-selector.tsx
  - app/_components/header.tsx
  - app/_components/footer.tsx
---

# Quick Task — Final Homepage UI/UX Polish

## Changes
1. **Section surface rhythm (`social-proof.tsx`, `footer.tsx`)**
   - Returned `"What Our Guests Say"` from `bg-muted/30` to `bg-background` so sections alternate dark (`Stays`) → elevated charcoal (`Experience`, `dark:bg-[#121312]`) → dark (`Testimonials`).
   - Kept faint top border (`border-border/60 dark:border-white/10`) on `Footer` and removed its extra top margin (`mt-0`) so the divider sits cleanly between Testimonials and Footer.
2. **Unified heading hierarchy & eyebrows (`landing-section-header.tsx`, `property-highlights.tsx`, `property-highlights-shimmer.tsx`, `experience-perks-band.tsx`, `social-proof.tsx`)**
   - Added optional `eyebrow` prop to `LandingSectionHeader` and standardized H2 scale across all three sections to `font-serif text-3xl md:text-5xl font-medium tracking-wide leading-[1.12]`.
   - Added `"OUR RETREATS"` above Stays and `"GUEST STORIES"` above Testimonials to match `"THE GREENMIST EXPERIENCE"`.
3. **Hero subtitle readability (`hero.tsx`)**
   - Deepened the centered soft radial dark scrim (`rgba(0,0,0,0.72)` center tapering to `rgba(0,0,0,0.42)` at 48% and transparent at 100%).
4. **Direct-booking perks contrast (`property-highlights.tsx`)**
   - Increased contrast of perks and icons beneath `"Compare All Retreats"` to `text-foreground/70 dark:text-white/70`.
5. **Booking bar guest label (`guest-selector.tsx`)**
   - Formatted guest label to omit kids when `kids === 0` (`"1 adult"`, `"2 adults"`, `"2 adults, 1 kid"`, `"2 adults, 2 kids"`).
   - Removed stray `console.log(guestCount)`.
6. **Sticky header booking path (`header.tsx`)**
   - Revealed a compact deep forest green `"Book a Stay"` button (`bg-forest text-forest-foreground hover:bg-forest-hover`) beside `Account` when scrolled past the hero (`isTargetPathname && isScrolled`), linking to `/stays`.
