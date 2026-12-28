# Codebase Structure

**Analysis Date:** 2026-12-28

## Directory Layout

```text
greenmist-website/
├── proxy.ts                            # Next.js 16 request proxy (calls Supabase session middleware)
├── next.config.ts                      # Image remotePatterns, qualities, local IP dev toggle
├── tsconfig.json                       # TypeScript strict config, `@/*` path alias to repo root
├── components.json                     # shadcn/ui config (`radix-maia`, `stone`, `hugeicons`)
├── eslint.config.mjs                   # ESLint 9 flat config (next/core-web-vitals + typescript)
├── postcss.config.mjs                  # Tailwind CSS v4 PostCSS plugin
├── package.json                        # Dependencies & scripts (`dev`, `build`, `start`, `lint`)
├── pnpm-lock.yaml                      # Lockfile (pnpm)
├── app/                                # Next.js App Router (routes + private `_` modules)
│   ├── globals.css                     # Tailwind v4 imports, theme tokens (OKLCH light/dark)
│   ├── layout.tsx                      # Root HTML layout, fonts, ThemeProvider, Header, Footer, Toaster
│   ├── page.tsx                        # `/` landing page
│   ├── loading.tsx                     # Root loading UI (`GreenMistLoader`)
│   ├── error.tsx                       # Root client error boundary
│   ├── icon.svg                        # App favicon
│   ├── vercel.ico                      # Unused/legacy icon asset
│   ├── (auth)/                         # Route group (no URL segment) for guest-only auth pages
│   │   ├── login/page.tsx              # `/login`
│   │   └── register/page.tsx           # `/register`
│   ├── account/                        # Protected account portal (guarded by `proxy.ts`)
│   │   ├── layout.tsx                  # Two-column layout with ProfileSidebar + LogoutButton
│   │   ├── page.tsx                    # `/account` profile & password settings
│   │   └── reservations/page.tsx       # `/account/reservations` bookings list & edit sheet
│   ├── stays/
│   │   ├── page.tsx                    # `/stays` property search & comparison
│   │   └── [propertySlug]/
│   │       ├── page.tsx                # `/stays/[propertySlug]` property detail & room selection
│   │       └── loading.tsx             # Property detail loading UI
│   ├── checkout/
│   │   └── page.tsx                    # `/checkout` booking review + exported URL/capacity helpers
│   ├── booking-success/
│   │   └── [reference]/
│   │       ├── page.tsx                # `/booking-success/[reference]` confirmation + `formatCurrency`
│   │       └── not-found.tsx           # Invalid booking reference UI
│   ├── estate/page.tsx                 # `/estate` static brand story page
│   ├── experiences/page.tsx            # `/experiences` static curated experiences page
│   ├── _components/                    # App-specific feature components & hooks (private folder)
│   │   ├── account/                    # Account portal client/presentational components
│   │   ├── booking-drawer/             # Right-side booking summary/add-ons sheet + hook
│   │   ├── booking-strip/              # Date/guest search bar + unused context provider
│   │   ├── checkout/                   # Checkout form & summary card
│   │   ├── property-detail/            # Property hero, intro, highlights, rooms list/card + hook
│   │   ├── property-types/             # `/stays` property grid, cards & shimmer skeleton
│   │   └── *.tsx / *.ts                # Shared shell, landing, loader & search hook modules
│   ├── _lib/                           # Supabase clients, data service & Server Actions
│   └── _utils/                         # Pure utility modules (date validation, unused icon map)
├── components/                         # shadcn-managed directory (auth forms + examples + `ui/`)
│   ├── login-form.tsx                  # Client login form (used by `app/(auth)/login/page.tsx`)
│   ├── signup-form.tsx                 # Client registration form (used by `app/(auth)/register/page.tsx`)
│   ├── component-example.tsx           # Unused shadcn demo component
│   ├── example.tsx                     # Unused shadcn demo wrapper
│   └── ui/                             # 21 shadcn/ui Radix primitive wrappers
├── lib/
│   └── utils.ts                        # `cn()` helper (`clsx` + `tailwind-merge`)
└── public/                             # Static images & default Next.js SVGs
```

## Directory Purposes

**`app/` (Routes & Special Files):**
- Purpose: Defines URL routing, layouts, loading/error states, and global CSS using Next.js App Router.
- Key files: `app/layout.tsx`, `app/globals.css`, `app/error.tsx`, `app/loading.tsx`, `app/page.tsx`.
- Route group `(auth)/`: Groups `/login` and `/register` logically without adding a URL segment.
- Private underscore folders (`_components/`, `_lib/`, `_utils/`): Excluded from Next.js routing by the leading `_` convention; hold all application-specific code.

**`app/_components/` (Domain & Layout Components):**
- Root-level files:
  - `header.tsx` (`"use client"`): Fixed scroll-aware navbar; exports `Header`, `NavLink`, `Logo`.
  - `mobile-menu.tsx`: Responsive navigation `Sheet` for mobile viewports.
  - `footer.tsx`: Site footer with link groups and copyright notice.
  - `template.tsx`: Fade-in wrapper rendered around `{children}` in `app/layout.tsx` (note: imported as a regular component, not Next.js `app/template.tsx`).
  - `hero.tsx`: Landing page full-viewport hero with `BookingStrip` (`navigateToPage="stays"`).
  - `property-highlights.tsx`: Async Server Component fetching `getProperties()` for the 3-column landing grid; exports `formatter()`.
  - `property-highlights-shimmer.tsx`: Suspense skeleton for `PropertyHighlights`.
  - `social-proof.tsx`: Static guest testimonials and `FiveStars`.
  - `landing-section-header.tsx`: Centered header block used on `/` sections.
  - `section-header.tsx`: Eyebrow + serif heading + description used on `/stays`.
  - `step-counter.tsx`: 2-step progress bar (`Step 1 of 2` / `Step 2 of 2`).
  - `booking-bar.tsx` (`"use client"`): Portal-mounted sticky bottom CTA bar on `/stays/[propertySlug]`.
  - `Buttons.tsx`: Exports `PrimaryButton` (search submit button with spinner state).
  - `sign-out.tsx`: `LogoutButton` form bound to `handleLogout` Server Action.
  - `greenmist-loader.tsx`, `greenmist-loader-mini.tsx`: Full-screen and inline spinner components.
  - `useBookingSearch.ts` (`"use client"`): Hook managing date/guest state and URL search-param navigation.
- Subfolders:
  - `account/`: `profile-sidebar.tsx` (`"use client"`), `reservations-list.tsx` (`"use client"`, `useOptimistic`), `reservation-card.tsx` (`"use client"`), `update-reservation.tsx` (`"use client"`, 654-line edit sheet), `update-user.tsx` (`"use client"`), `update-password.tsx` (`"use client"`), `form-field.tsx`.
  - `booking-drawer/`: `booking-drawer.tsx` (`"use client"`, `BookingSheet` + empty/error states + `AddOnProps`), `use-drawer-info.ts` (`"use client"`, GST pricing, add-on state, checkout navigation).
  - `booking-strip/`: `booking-strip.tsx` (`"use client"`), `date-field.tsx`, `guest-selector.tsx`, `booking-strip-context.tsx` (`"use client"`, unused `BookingProvider`/`useBooking`).
  - `checkout/`: `checkout.tsx` (`"use client"`, `CheckoutPage`, `GuestForm`, `CheckoutSummaryCard`, `SummaryRow`, `PriceRow`, `TrustTiles`, `ReservationData`).
  - `property-detail/`: `property-hero.tsx`, `property-intro.tsx`, `property-highlights.tsx`, `property-rooms.tsx` (Server), `rooms-list.tsx` (Server, exports `RoomDetails`), `room-card.tsx` (`"use client"`), `useRoomSelection.ts`.
  - `property-types/`: `property-list.tsx` (Server `PropertyGrid`, exports `PropertyProps`), `property-card.tsx`, `property-list-shimmer.tsx`.

**`app/_lib/` (Backend Integration & Server Actions):**
- Purpose: Encapsulates Supabase client creation, database/RPC queries, auth, and booking mutations.
- Files:
  - `supabase.ts`: Module-level anon `@supabase/supabase-js` client (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
  - `supabase-server.ts`: Async cookie-aware `@supabase/ssr` client for Server Components and Server Actions.
  - `supabase-middleware.ts`: `updateSession(request)` invoked by `proxy.ts` to refresh auth tokens and redirect protected/auth routes.
  - `supabase-client.ts`: Browser `@supabase/ssr` helper (currently unused).
  - `data-service.ts`: Queries and RPC wrappers (`getProperties`, `getProperties2`, `getPropertyDetails`, `getRoomTypes`, `getRoomTypes2`, `getRoomDetails`, `getAddOns`, `checkAvailability`, `checkAvailabilityByProperty`, `getCheckoutRoom`, `createBooking`, `bookingExist`, `existingBookedRooms`).
  - `auth.ts` (`"use server"`): `getUserData`, `handleLogin`, `handleRegister`, `handleUpdate`, `handlePasswordChange`, `handleLogout`.
  - `booking-actions.ts` (`"use server"`): `createBookingAction`, `deleteReservationAction`, `updateReservation`.

**`app/_utils/` (Domain Utilities):**
- `validation.ts`: `isStrictISODate()` and `getValidDates()` (`date-fns` parsing, clamping past dates to today/tomorrow).
- `icon-map.ts`: Maps property highlight keys to Hugeicons symbols (currently unused).

**`components/` (shadcn Root Directory):**
- Purpose: Target directory configured in `components.json` (`@/components` and `@/components/ui`).
- Top-level files:
  - `login-form.tsx` (`"use client"`): Used by `app/(auth)/login/page.tsx`.
  - `signup-form.tsx` (`"use client"`): Used by `app/(auth)/register/page.tsx`.
  - `component-example.tsx`, `example.tsx`: Unused shadcn starter demo files.
- `components/ui/` (21 files):
  - Actively used in app code: `badge.tsx`, `button.tsx`, `button-group.tsx`, `calendar.tsx`, `card.tsx`, `checkbox.tsx`, `field.tsx`, `input.tsx`, `label.tsx`, `popover.tsx`, `scroll-area.tsx`, `separator.tsx`, `sheet.tsx`.
  - Installed/scaffolded for `component-example.tsx` or currently unused in app routes: `alert-dialog.tsx`, `combobox.tsx`, `dropdown-menu.tsx`, `input-group.tsx`, `select.tsx`, `textarea.tsx` (used by `input-group.tsx` and `component-example.tsx`), `drawer.tsx` (0 imports), `sonner.tsx` (0 imports — `app/layout.tsx` imports `Toaster` directly from `"sonner"`).

**`lib/` (shadcn Utility Root):**
- `lib/utils.ts`: Exports `cn(...inputs: ClassValue[])` used across `components/ui/` and app components (aliased as `@/lib/utils` in `components.json`).

**`public/` (Static Assets):**
- Active photography: `gm-hero-bg.jpg` (`hero.tsx`), `about-us-hero.png` & `about-us.png` (`estate/page.tsx`), `tea-walk.png`, `private-dining.png`, `valley-trek.png` (`experiences/page.tsx`).
- Unused/default assets: `hero-bg.jpg`, `hero-bg-2.jpg`, `next.svg`, `vercel.svg`, `window.svg`.
- Note: `app/experiences/page.tsx:41` references `/images/experiences-hero.jpg`, which is not present in `public/`.

## Naming & Organization Note (`app/_components/` vs `components/`)

The repository has **two component trees** due to mixing Next.js private-folder organization with default shadcn CLI output:
- `components/` (and `components/ui/`, `lib/utils.ts`) is the **shadcn/ui CLI target** declared in `components.json` (`"@/components"`, `"@/components/ui"`, `"@/lib/utils"`). Only generic UI primitives and the two shadcn auth blocks (`login-form.tsx`, `signup-form.tsx`) live here.
- `app/_components/` (and `app/_lib/`, `app/_utils/`) holds **all GreenMist domain logic, feature components, hooks, and Supabase integration**, kept private inside `app/`.
- **Convention going forward:** Install/generate generic design-system primitives into `components/ui/` via shadcn. Place new feature components, domain hooks, and data/action modules under `app/_components/<feature>/`, `app/_lib/`, and `app/_utils/` (and move shared pure helpers out of `page.tsx` files into `app/_utils/`).

## Key File Locations

**Entry Points:**
- `proxy.ts`: Request-level auth refresh & redirect proxy.
- `app/layout.tsx`: Root layout shell.
- `app/page.tsx`: Home route (`/`).

**Configuration:**
- `next.config.ts`: Next.js image config (Supabase storage, Google, Pexels).
- `tsconfig.json`: Path alias `@/*` → `./*`.
- `components.json`: shadcn registry & alias settings.
- `app/globals.css`: Tailwind v4 theme variables.
- `.env.local`: Local environment variables (present; contents not read).

**Core Logic:**
- `app/_lib/data-service.ts`: All Supabase table queries & RPC wrappers.
- `app/_lib/booking-actions.ts`: Booking create/update/delete Server Actions.
- `app/_lib/auth.ts`: Auth & profile Server Actions.
- `app/_utils/validation.ts`: Date validation & fallback logic.
- `app/checkout/page.tsx`: Also houses `distributeGuestsInRooms`, `sanitizeCheckoutQuery`, `buildCheckoutUrl`.

**Testing:**
- Not detected (no test framework, config, or `*.test.*`/`*.spec.*` files exist in the repository).

## Naming Conventions

**Files:**
- Most files use `kebab-case`: `booking-strip.tsx`, `data-service.ts`, `use-drawer-info.ts`, `property-card.tsx`.
- Exceptions using `PascalCase` or `camelCase`: `Buttons.tsx`, `useBookingSearch.ts`, `useRoomSelection.ts`.

**Directories:**
- Route directories use `kebab-case` (`booking-success`) or App Router syntax (`(auth)`, `[propertySlug]`, `[reference]`).
- Private non-route folders inside `app/` use leading underscore: `_components`, `_lib`, `_utils`.

## Where to Add New Code

**New Public or Protected Route:**
- Add `app/<route>/page.tsx` (plus optional `loading.tsx` / `not-found.tsx`).
- If auth-gated, update `isProtectedRoute` in `app/_lib/supabase-middleware.ts:36`.

**New Feature Component or Hook:**
- Place inside `app/_components/<feature-name>/` using `kebab-case`.
- Add `"use client"` only on interactive leaves; keep data fetching in Server Components.

**New Server Action or DB Query:**
- Queries / RPC wrappers: `app/_lib/data-service.ts` (prefer `supabase-server.ts` when user session/RLS context matters).
- Mutations: `app/_lib/booking-actions.ts`, `app/_lib/auth.ts`, or a new `"use server"` file in `app/_lib/`.

**New Shared UI Primitive:**
- Place in `components/ui/` (via shadcn CLI so it matches `components.json`).

**New Pure Helper / Shared Type:**
- Place in `app/_utils/` (domain helpers) or `lib/utils.ts` (CSS/generic helpers) rather than exporting from `page.tsx`.

## Special Directories

- **`.next/`**: Next.js build/dev output (generated, ignored by git).
- **`node_modules/`**: pnpm dependencies (generated, ignored by git).
- **`.planning/`**: GSD planning and codebase analysis documents.

---

*Structure analysis: 2026-12-28*
