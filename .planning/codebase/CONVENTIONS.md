# Coding Conventions

**Analysis Date:** 2026-12-28

## Naming Patterns

**Files:**
- Next.js App Router files follow framework conventions: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx` (e.g., `app/stays/[propertySlug]/page.tsx`, `app/booking-success/[reference]/not-found.tsx`).
- UI primitives in `components/ui/` and most components in `app/_components/` use **kebab-case** (e.g., `app/_components/account/reservation-card.tsx`, `app/_components/booking-drawer/booking-drawer.tsx`, `components/login-form.tsx`).
- **Inconsistency to avoid in new code:** `app/_components/Buttons.tsx` uses PascalCase, and custom hooks mix kebab-case and camelCase (`app/_components/booking-drawer/use-drawer-info.ts` vs `app/_components/useBookingSearch.ts` and `app/_components/property-detail/useRoomSelection.ts`). Standardize new files on **kebab-case**.
- Private App Router folders use the leading-underscore convention: `app/_components/`, `app/_lib/`, `app/_utils/`.

**Components:**
- Use **PascalCase** for React components (`ReservationCard`, `BookingSheet`, `CheckoutSummaryCard`, `PropertyGrid`).
- Default exports are used for page components and most feature components in `app/_components/` (e.g., `app/_components/header.tsx`, `app/_components/account/reservations-list.tsx`).
- Named exports are used for Shadcn primitives (`components/ui/*`), `components/login-form.tsx`, `components/signup-form.tsx`, `app/_components/Buttons.tsx`, `app/_components/account/form-field.tsx`, `app/_components/account/update-reservation.tsx`, and `app/_components/booking-bar.tsx`.
- Helper/sub-components (such as `SummaryRow`, `PriceRow`, `GuestForm`, `TrustTiles`, `ReservationEditor`) are defined in the same file as their parent feature component.

**Functions & Server Actions:**
- Use **camelCase** for functions, utilities, and handlers (`getValidDates`, `sanitizeCheckoutQuery`, `distributeGuestsInRooms`, `handleAvailabilitySearch`).
- Auth server actions in `app/_lib/auth.ts` use the `handle*` prefix (`handleLogin`, `handleRegister`, `handleUpdate`, `handlePasswordChange`, `handleLogout`).
- Booking server actions in `app/_lib/booking-actions.ts` mix `*Action` suffix (`createBookingAction`, `deleteReservationAction`) with bare verb naming (`updateReservation`). Prefer the `*Action` suffix for new server actions.
- Data-fetching functions in `app/_lib/data-service.ts` use descriptive verbs (`getProperties`, `getPropertyDetails`, `getRoomDetails`, `checkAvailability`, `createBooking`, `bookingExist`). Two legacy/v2 pairs coexist (`getProperties`/`getProperties2`, `getRoomTypes`/`getRoomTypes2`).

**Hooks:**
- Prefix custom hooks with `use` (`useDrawerInfo`, `useBookingSearch`, `useRoomSelection`, `useBooking`).
- Keep client hooks co-located with their owning feature folder under `app/_components/` (e.g., `app/_components/booking-drawer/use-drawer-info.ts`). There is no top-level `hooks/` directory even though `components.json` configures `"hooks": "@/hooks"`.

**Variables & Constants:**
- Use **camelCase** for local variables and state (`dateFrom`, `dateTo`, `guestCount`, `availabilityStatus`).
- Use **UPPER_SNAKE_CASE** for module-level constants (`TAXES_RATE`, `SUPABASE_IMG_BASE_URL`, `SUPABASE_BASE_IMG_URL`, `ICON_MAP`).
- Query parameter keys in URLs use camelCase (`checkIn`, `checkOut`, `roomCount`, `showBooking`), while Supabase database columns/payloads mix camelCase (`numNights`, `numAdults`, `numKids`, `roomsCount`, `basePriceAtBooking`, `addOnsAtBooking`, `totalPriceAtBooking`) and snake_case (`check_in`, `check_out`, `booking_code`, `room_type_id`, `property_id`, `add_ons`, `max_adults`, `max_kids`).

**Types:**
- Use **PascalCase** for types and interfaces (`ReservationProp`, `BookingDataProps`, `ReservationData`, `AddOnProps`, `GuestCountProp`, `RoomDetails`, `PropertyProps`, `AvailabilityStatus`).
- Prefer `type` for props, unions, and data payloads; `interface` is used in `app/_components/property-detail/rooms-list.tsx` (`RoomDetails`).
- Component prop objects are frequently typed inline rather than extracted unless exported for reuse across routes.
- Supabase joined relations are typed as union arrays/objects where PostgREST cardinality can vary (e.g., `ReservationProp` in `app/account/reservations/page.tsx` types `properties` and `roomType` as `T | T[] | null`, and `app/_components/account/reservation-card.tsx` guards with `Array.isArray(...)`).
- Explicit `any` violates ESLint (`@typescript-eslint/no-explicit-any`): currently 5 errors remain in `app/_lib/auth.ts` (`prevState: any` on lines 19, 35, 75, 120) and `app/_lib/booking-actions.ts` (`catch (error: any)` on line 151). Type `useActionState` state parameters explicitly and narrow caught errors with `unknown` + `instanceof Error`.

## Code Style

**TypeScript:**
- Configured in `tsconfig.json` with `"strict": true`, `"target": "ES2017"`, `"module": "esnext"`, `"moduleResolution": "bundler"`, `"jsx": "react-jsx"`, `"isolatedModules": true`, `"noEmit": true`, and `"skipLibCheck": true`.
- Path alias `@/*` maps to the repository root (`"./*"`).
- Current `pnpm exec tsc --noEmit` baseline passes with **0 errors**.

**Formatting:**
- No Prettier, Biome, or `.editorconfig` configuration exists in the repository.
- Observed style uses 2-space indentation, double quotes for strings, trailing commas in multi-line literals/arguments, and semicolons in `app/` and `components/login-form.tsx`/`components/signup-form.tsx` (whereas generated Shadcn files in `components/ui/` and `lib/utils.ts` omit semicolons).
- Larger files (`app/checkout/page.tsx`, `app/_components/checkout/checkout.tsx`, `app/_components/booking-drawer/booking-drawer.tsx`) use ASCII banner comments (`// ================= IMPORTS =================`) to separate sections.

**Linting:**
- ESLint 9 flat config in `eslint.config.mjs` extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, ignoring `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.
- Run via `pnpm lint` (executes `eslint`).
- Current baseline (`pnpm exec eslint .`): **28 problems (5 errors, 23 warnings)**:
  - **5 errors:** `@typescript-eslint/no-explicit-any` in `app/_lib/auth.ts` (lines 19, 35, 75, 120) and `app/_lib/booking-actions.ts` (line 151).
  - **22 warnings:** `@typescript-eslint/no-unused-vars` across `app/_components/account/update-reservation.tsx`, `app/_components/booking-drawer/use-drawer-info.ts`, `app/_components/booking-strip/booking-strip.tsx`, `app/_components/checkout/checkout.tsx`, `app/_components/property-detail/room-card.tsx`, `app/_components/property-detail/rooms-list.tsx`, `app/_components/property-detail/useRoomSelection.ts`, `app/_lib/booking-actions.ts`, `app/_lib/data-service.ts`, `app/_lib/supabase-server.ts`, `app/layout.tsx`, and `app/stays/page.tsx`.
  - **1 warning:** `@next/next/no-img-element` in `components/component-example.tsx:85`.

## Styling Conventions

**Tailwind CSS v4 & Theme Tokens:**
- Configured via `@tailwindcss/postcss` (`postcss.config.mjs`) and `app/globals.css` (no `tailwind.config.*` file; `components.json` leaves `"config": ""`).
- `app/globals.css` imports `tailwindcss`, `tw-animate-css`, and `shadcn/tailwind.css`, declares `@custom-variant dark (&:is(.dark *));`, and maps semantic design tokens inside `@theme inline` (`--color-background`, `--color-foreground`, `--color-primary`, `--color-secondary`, `--color-muted`, `--color-accent`, `--color-destructive`, `--color-border`, `--color-input`, `--color-ring`, `--color-card`, `--color-popover`, `--color-chart-1..5`, `--color-sidebar-*`, `--radius-sm..4xl`).
- Light (`:root`) and dark (`.dark`) palettes use `oklch(...)` values (emerald primary `oklch(0.6 0.13 163)` in light mode, `oklch(0.7 0.15 162)` in dark mode; stone neutrals; `--radius: 0.45rem`).
- Fonts are loaded via `next/font/google` in `app/layout.tsx`: `Figtree` (`--font-sans`), `Geist` (`--font-geist-sans`), and `Geist_Mono` (`--font-geist-mono`).
- **Caveat:** `app/globals.css` defines `--font-mono: var(--font-geist-mono);` and `--font-sans: var(--font-sans);`, while components widely apply `font-serif` (e.g., `app/error.tsx`, `components/login-form.tsx`, `app/_components/checkout/checkout.tsx`) without a custom `--font-serif` token declared in `app/globals.css` (falls back to system serif).
- Global rules in `@layer base` apply `border-border outline-ring/50`, `scroll-behavior: smooth !important`, and `bg-background text-foreground`. `ThemeProvider` from `next-themes` wraps the app in `app/layout.tsx` with `attribute="class" defaultTheme="system" enableSystem`.
- Prefer semantic token utilities (`bg-background`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `text-destructive`, `border-border`) over raw palette colors (`bg-gray-50`, `text-gray-500`, `border-gray-200`, `bg-stone-200/75` still appear in `app/_components/checkout/checkout.tsx` and `app/_components/account/update-reservation.tsx`).

**Class Merging (`cn()` vs `clsx()`):**
- `lib/utils.ts` exports `cn(...inputs: ClassValue[])` wrapping `twMerge(clsx(inputs))`.
- `components/` uses `cn()` consistently (**132 occurrences** across `components/ui/`, `components/login-form.tsx`, and `components/signup-form.tsx`).
- `app/` currently uses raw `clsx()` directly (**11 occurrences** across `header.tsx`, `step-counter.tsx`, `property-highlights.tsx`, `room-card.tsx`, `property-card.tsx`, `booking-drawer.tsx`, `checkout.tsx`, `update-reservation.tsx`) and `cn()` only **1 time**. Use `cn()` from `@/lib/utils` for new/updated components so Tailwind utility conflicts are properly merged.

**Shadcn, Radix UI, Base UI, Vaul & Icons:**
- `components.json` configures Shadcn style `"radix-maia"`, `rsc: true`, `tsx: true`, `baseColor: "stone"`, `cssVariables: true`, and `iconLibrary: "hugeicons"`.
- 21 UI primitives live in `components/ui/`:
  - **12 wrap `radix-ui`:** `alert-dialog.tsx`, `badge.tsx`, `button-group.tsx`, `button.tsx`, `checkbox.tsx`, `dropdown-menu.tsx`, `label.tsx`, `popover.tsx`, `scroll-area.tsx`, `select.tsx`, `separator.tsx`, `sheet.tsx` (13 total `radix-ui` imports across the repo).
  - **1 wraps `@base-ui/react`:** `components/ui/combobox.tsx`.
  - **1 wraps `vaul`:** `components/ui/drawer.tsx`.
  - **Others:** `calendar.tsx` (`react-day-picker`), `sonner.tsx` (`sonner` + `next-themes`), and pure styled wrappers (`card.tsx`, `field.tsx`, `input-group.tsx`, `input.tsx`, `textarea.tsx`).
- Variants use `class-variance-authority` (`cva`) and primitives attach `data-slot="..."` attributes (e.g., `components/ui/button.tsx`).
- **Icons:** Use `@hugeicons/react` (`<HugeiconsIcon icon={...} strokeWidth={1.5} />`) with `@hugeicons/core-free-icons` (34/35 importing files), or look up domain icons via `ICON_MAP` in `app/_utils/icon-map.ts`. `lucide-react` is listed in `package.json` but has **0 imports** in the codebase.

## Import Organization

**Order (observed, not lint-enforced):**
1. `"use client"` or `"use server"` directive when required.
2. Framework/external packages (`react`, `next/*`, `date-fns`, `sonner`, `@hugeicons/*`, `radix-ui`).
3. Internal `@/` alias imports (`@/components/ui/*`, `@/lib/utils`, `@/app/_lib/*`, `@/app/_utils/*`, `@/app/_components/*`).
4. Relative imports (`./*`, `../*`) for co-located siblings (frequently mixed with `@/app/...` inside `app/`).

**Path Aliases:**
- `@/*` maps to `./*` (`tsconfig.json`, `components.json`).
- Files inside `components/` always use `@/` imports; files inside `app/` mix relative imports (`./supabase-server`, `../_utils/validation`) and `@/app/...` imports (`@/app/_lib/data-service`, `@/app/_lib/booking-actions`).

## Error Handling & Toast Feedback

**Error & Not-Found Boundaries:**
- Root error boundary: `app/error.tsx` (Client Component) logs `console.error("GreenMist Error:", error)`, renders `error.digest || "Unknown"`, and provides `Try Again` (`reset()`) and `Return to Home` buttons.
- Route-level 404: `app/booking-success/[reference]/not-found.tsx` is triggered via `notFound()` in `app/booking-success/[reference]/page.tsx` when `!bookingData` (and in `app/_lib/data-service.ts` `getRoomDetails` when `!roomDetails`).
- Loading states: `app/loading.tsx`, `app/stays/[propertySlug]/loading.tsx`, plus skeleton components (`app/_components/property-types/property-list-shimmer.tsx`, `app/_components/property-highlights-shimmer.tsx`).
- There is no root `app/not-found.tsx` and no `app/global-error.tsx`.

**Server Action & Data Service Error Patterns:**
- `app/_lib/auth.ts` returns `{ success: boolean, error?: string, message?: string }` objects for `useActionState` forms (`components/login-form.tsx`, `components/signup-form.tsx`, `app/_components/account/update-user.tsx`, `app/_components/account/update-password.tsx`), and calls `redirect(...)` on successful login/password change/logout.
- `app/_lib/booking-actions.ts` mixes three patterns:
  - `createBookingAction`: silently returns `undefined` on missing required fields, throws `new Error(...)` on `numAdults > 10` or DB insert failure, and calls `redirect(...)` on success.
  - `deleteReservationAction`: returns `{ success: false, error: string }` or `{ success: true }`.
  - `updateReservation`: wraps logic in `try/catch` and inconsistently returns `{ success: false, message: string }` for unauthenticated requests vs `{ success: false, error: string }` for DB/caught errors.
- `app/_lib/data-service.ts` mixes throwing `new Error(...)` (`getProperties`, `getPropertyDetails`, `getRoomTypes`, `getRoomDetails`, `getAddOns`, `checkAvailability`, `checkAvailabilityByProperty`) with returning fallback values (`[]` in `getProperties2`, `null` in `getCheckoutRoom`, `undefined` in `getRoomTypes2`, `0`/`undefined` in `existingBookedRooms`).

**Toast Feedback (`sonner`):**
- `app/layout.tsx` mounts `<Toaster />` imported directly from `"sonner"` — **not** the themed wrapper at `components/ui/sonner.tsx` (which wires `useTheme()`, Hugeicons, and CSS variables `--popover`/`--popover-foreground`/`--border`). Switching `app/layout.tsx` to `@/components/ui/sonner` will align toasts with light/dark theme tokens.
- Only **4 `toast.*` calls** exist in the codebase, all inside account reservation actions:
  - `app/_components/account/reservations-list.tsx` lines 30 & 35 (`toast.error` / `toast.success` for reservation cancellation).
  - `app/_components/account/update-reservation.tsx` lines 355 & 357 (`toast.success` / `toast.error` for reservation updates).
- Auth and profile forms (`components/login-form.tsx`, `components/signup-form.tsx`, `app/_components/account/update-user.tsx`, `app/_components/account/update-password.tsx`) render inline `bg-destructive/10 border border-destructive/20` error banners instead of toasts. Note `update-user.tsx` renders `state?.error` but does **not** render `state?.message` on success.

## Validation

**Centralized Date Validation (`app/_utils/validation.ts`):**
- `isStrictISODate(dateStr: string)`: enforces `/^\d{4}-\d{2}-\d{2}$/` before `parseISO`.
- `getValidDates(checkInParam?: string, checkOutParam?: string)`: parses strict ISO dates with `date-fns`, defaults invalid/missing values to `today`/`tomorrow`, clamps past `checkIn` dates to `today` (resetting `checkOut` to `tomorrow`), and guarantees `checkOut` is strictly after `checkIn` (`addDays(checkIn, 1)`).

**Query Sanitization & URL Canonicalization:**
- `app/checkout/page.tsx` exports `sanitizeCheckoutQuery`, `distributeGuestsInRooms`, and `buildCheckoutUrl`. These helpers are imported across routes and client components (`app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`, `app/_components/booking-drawer/booking-drawer.tsx`, `app/_components/property-detail/rooms-list.tsx`, `app/_components/account/update-reservation.tsx`).
- Server pages (`app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`, `app/checkout/page.tsx`) compare the incoming query string against a rebuilt canonical URL and call `redirect(canonicalUrl)` when tampered or missing defaults.
- **Note:** `sanitizeCheckoutQuery` clamps `adults` to `[1, 20]` and `kids` to `[0, 10]` (defaulting invalid/missing to `2` adults and `0` kids), while `createBookingAction` enforces `bookingData.numAdults > 10` (different cap than checkout query sanitization).
- **No schema validation library** (e.g., Zod, Valibot, Yup) is installed in `package.json`; form and server-action inputs use manual `if (...)` checks and HTML `required`/`type="email"` attributes.

## Logging

- No structured logging library is used. There are **35 `console.log`/`console.error`/`console.warn` calls** across the codebase, including debug logs inside server actions and data-service functions (e.g., `app/_lib/auth.ts` logs old/new emails and password update responses, `app/_lib/data-service.ts` logs fetched properties and availability results, `app/_components/property-detail/useRoomSelection.ts` logs deselection state, `app/_components/booking-strip/booking-strip-context.tsx` logs `"Is this used anywhere?"`).

## Comments

- Comments explain intent, business rules, and future work (e.g., `app/_utils/validation.ts` step list, `app/_lib/data-service.ts` adult-per-2-children rule, `proxy.ts` matcher explanation).
- Several files retain `// MENTOR NOTE:` review comments (`app/_components/account/update-reservation.tsx`) and commented-out legacy code (`app/_lib/booking-actions.ts`, `app/_components/booking-drawer/use-drawer-info.ts`).
- JSDoc/TSDoc blocks are not used.

## Git Commit Patterns

Observed from the most recent 25 commits (`git log -n 25 --oneline`):
- **Historical/dominant style (23 of 25 recent commits):** Uppercase category prefix followed by a colon and space (occasionally hyphen), often bundling multiple unrelated changes in one message:
  - `ADD:` (e.g., `2c0003b ADD: shadcn toast(sooner) FIX: react portal for booking bar ADD: Reservations page ...`)
  - `FIX:` (e.g., `96ed63e IMPROVE: Mobile menu styling FIX: availability check ...`, `f90ad9f FIX: page added for booking not found`)
  - `REFINE:`, `REFACTOR:` (also mixed-case `REFactor:` in `5be8f34`), `IMPROVE:`, `UPDATE:`
- **Latest commits (2 most recent):** Conventional Commits lowercase format:
  - `e589c10 refactor: enhance styling and layout in login and signup forms for improved user experience`
  - `01e5654 refactor: update layout and styling across various components for improved UX`
- **Recommendation:** Follow the latest lowercase Conventional Commits format (`feat:`, `fix:`, `refactor:`, `chore:`, `test:`) with one focused logical change per commit.

---

*Convention analysis: 2026-12-28*
