<!-- refreshed: 2026-12-28 -->
# Architecture

**Analysis Date:** 2026-12-28

## System Overview

GreenMist is a full-stack luxury retreat booking web application built on **Next.js 16.1.3 (App Router)**, **React 19.2.3**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL + RPCs + Auth + Storage). There are no custom REST API route handlers (`app/api/` does not exist); all reads run directly in Server Components (and one client call in `UpdateReservation`) via `@supabase/supabase-js` or `@supabase/ssr`, and all mutations run via React Server Actions (`"use server"`).

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         Browser / Client                             │
│  URL Search Params (?checkIn&checkOut&adults&kids&room&showBooking)  │
│  Client Hooks: `useBookingSearch`, `useRoomSelection`, `useDrawerInfo`│
│  Client UI: `BookingStrip`, `RoomCard`, `BookingSheet`, `CheckoutPage`│
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTP Request / RSC / Server Action
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    Next.js 16 Request Boundary                       │
│  `proxy.ts` → `app/_lib/supabase-middleware.ts` (`updateSession`)    │
│  Refreshes Supabase auth cookies; guards `/account/*` & auth routes  │
└───────────────────────────────┬──────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                  App Router Server Components                        │
│  Public: `/`, `/stays`, `/stays/[propertySlug]`, `/estate`,          │
│          `/experiences`, `/checkout`, `/booking-success/[reference]` │
│  Auth Group: `(auth)/login`, `(auth)/register`                       │
│  Protected: `/account`, `/account/reservations`                      │
└──────────┬────────────────────────────────────────┬──────────────────┘
           │ Reads                                  │ Mutations (`"use server"`)
           ▼                                        ▼
┌─────────────────────────────────┐  ┌─────────────────────────────────┐
│  `app/_lib/data-service.ts`     │  │  `app/_lib/auth.ts`             │
│  Uses anon `supabase.ts` client │  │  `app/_lib/booking-actions.ts`  │
│  (except inline SSR queries in  │  │  Uses cookie `supabase-server.ts`│
│   `app/account/*/page.tsx`)     │  │  (except `createBookingAction`  │
│                                 │  │   calls `data-service.ts`)      │
└──────────┬──────────────────────┘  └──────────────┬──────────────────┘
           │                                        │
           ▼                                        ▼
┌──────────────────────────────────────────────────────────────────────┐
│                           Supabase Backend                           │
│  Tables: `properties`, `roomType`, `addOns`, `bookings`, `profiles`  │
│  RPCs: `get_available_properties`, `get_available_rooms`,            │
│        `get_checkout_room_data`, `check_rooms_availability`,         │
│        `available_rooms2`                                            │
│  Auth: email/password via `@supabase/ssr` cookies                    │
│  Storage: `property-images` public bucket (`next.config.ts`)         │
└──────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Request Proxy | Intercepts non-static requests to refresh Supabase session cookies and enforce auth redirects | `proxy.ts`, `app/_lib/supabase-middleware.ts` |
| Root Layout & Shell | Loads fonts (`Figtree`, `Geist`, `Geist_Mono`), wraps app in `ThemeProvider`, renders `Header`, `Template`, `Toaster`, `Footer` | `app/layout.tsx`, `app/_components/header.tsx`, `app/_components/footer.tsx`, `app/_components/template.tsx` |
| Supabase Clients | Three client factories/instances: stateless anon client, cookie-bound SSR client, browser client (unused) | `app/_lib/supabase.ts`, `app/_lib/supabase-server.ts`, `app/_lib/supabase-client.ts` |
| Data Access Layer | Table queries and RPC calls for properties, rooms, add-ons, availability, and bookings | `app/_lib/data-service.ts` |
| Auth Server Actions | Login, register, profile update, password change, logout, and `getUserData()` helper | `app/_lib/auth.ts` |
| Booking Server Actions | Booking creation (`GM-` nanoid code), cancellation (hard delete), and modification | `app/_lib/booking-actions.ts` |
| URL & Date Utilities | Strict `YYYY-MM-DD` date parsing, fallback defaults, past-date reset | `app/_utils/validation.ts` |
| Booking Search State | Manages date/guest draft state and pushes/replaces URL search params | `app/_components/useBookingSearch.ts` |
| Room Selection State | Toggles `room` and `showBooking` query params on property detail page | `app/_components/property-detail/useRoomSelection.ts` |
| Booking Drawer State | Syncs sheet open state with `?showBooking=true`, holds add-on toggles, computes GST totals, navigates to `/checkout` | `app/_components/booking-drawer/use-drawer-info.ts` |
| Checkout Flow | Guest info reducer, dynamic pricing summary, and Server Action submission | `app/checkout/page.tsx`, `app/_components/checkout/checkout.tsx` |
| Account Portal | Profile settings, password change, reservation list with optimistic delete, modification sheet | `app/account/layout.tsx`, `app/account/page.tsx`, `app/account/reservations/page.tsx` |

## Pattern Overview

**Overall:** Server-First Next.js App Router with URL-Driven Booking State and Server Action Mutations

**Key Characteristics:**
- **SSR by default:** All page files under `app/` are Server Components; only interactive leaf widgets (`"use client"`) run in the browser (16 files under `app/`, plus `components/login-form.tsx`, `components/signup-form.tsx`, and Radix/interactive `components/ui/*` primitives).
- **URL as the booking state store:** Instead of global React Context, the booking funnel (`/` -> `/stays` -> `/stays/[propertySlug]` -> `/checkout`) persists `checkIn`, `checkOut`, `adults`, `kids`, `room`, `roomCount`, `addons`, and `showBooking` in URL search parameters. Server pages canonicalize and validate query params via `sanitizeCheckoutQuery` and `getValidDates`, redirecting malformed URLs back to canonical form.
- **Database-side availability logic:** Availability, remaining room counts, and checkout room payloads are computed in PostgreSQL RPC functions rather than in Node.js application code.
- **Next.js 16 `proxy.ts` convention:** Uses the exported `proxy(request: NextRequest)` entry point (`proxy.ts:4`) instead of legacy `middleware.ts`.
- **Streaming with `<Suspense>`:** `/` streams `PropertyHighlights` (`app/page.tsx:11-13`), `/stays` streams `PropertyGrid` (`app/stays/page.tsx:76-78`), and `/stays/[propertySlug]` streams `RoomsList` via `PropertyRooms` (`app/_components/property-detail/property-rooms.tsx:41-49`).

## Route Map

| Route | File | Rendering | Auth | Data Sources / Notes |
|-------|------|-----------|------|----------------------|
| `/` | `app/page.tsx` | Server Component (Suspense) | Public | `Hero` (`BookingStrip` client child), `PropertyHighlights` (`getProperties()`), `SocialProof` (static) |
| `/stays` | `app/stays/page.tsx` | Server Component (dynamic via `searchParams`) | Public | Validates/redirects to canonical URL; `PropertyGrid` calls `getProperties2()` RPC (`get_available_properties`) |
| `/stays/[propertySlug]` | `app/stays/[propertySlug]/page.tsx` | Server Component (dynamic via `searchParams`) | Public | Calls `getPropertyDetails()`, canonicalizes URL, streams `RoomsList` calling `getRoomTypes2()` RPC (`get_available_rooms`) + `getAddOns()`; renders `BookingSheet` + `BookingBar` portal |
| `/checkout` | `app/checkout/page.tsx` | Server Component (dynamic via `searchParams`) | Public (prefills if signed in) | Parallel `getCheckoutRoom()` RPC + `getAddOns()`, plus `getUserData()`; validates capacity via `distributeGuestsInRooms()`; renders client `CheckoutPage` |
| `/booking-success/[reference]` | `app/booking-success/[reference]/page.tsx` | Server Component | Public | Calls `bookingExist(reference)` on `bookings` joined with `properties` & `roomType`; calls `notFound()` → `not-found.tsx` |
| `/estate` | `app/estate/page.tsx` | Server Component (static) | Public | Static brand story using local `public/about-us*.png` assets |
| `/experiences` | `app/experiences/page.tsx` | Server Component (static) | Public | Static curated list using local `public/tea-walk.png`, `private-dining.png`, `valley-trek.png` |
| `/login` | `app/(auth)/login/page.tsx` | Server Wrapper → Client `LoginForm` | Guest-only (redirected to `/account` if signed in) | Uses `useActionState(handleLogin, null)` |
| `/register` | `app/(auth)/register/page.tsx` | Server Wrapper → Client `SignupForm` | Guest-only (redirected to `/account` if signed in) | Uses `useActionState(handleRegister, null)` |
| `/account` | `app/account/page.tsx` | Server Component inside `app/account/layout.tsx` | Protected (redirected to `/login` if unauthenticated) | Queries `profiles.full_name` via `supabase-server.ts`; renders `UpdateUser` and `UpdatePassword` |
| `/account/reservations` | `app/account/reservations/page.tsx` | Server Component inside `app/account/layout.tsx` | Protected | Queries `bookings` (by `email`) and `addOns` via `supabase-server.ts`; renders `ReservationsList` (`useOptimistic`) and `UpdateReservation` sheet |

Route-level boundaries:
- Global error boundary: `app/error.tsx` (`"use client"`)
- Global loading state: `app/loading.tsx` → `GreenMistLoader`
- Property detail loading state: `app/stays/[propertySlug]/loading.tsx` → `GreenMistLoader`
- Booking reference 404: `app/booking-success/[reference]/not-found.tsx`
- Unimplemented links referenced in UI: `/contact`, `/faq`, `/privacy`, `/terms` (linked from `app/_components/footer.tsx` and `app/booking-success/[reference]/not-found.tsx`) have no route files.

## Layers

**Edge/Request Layer (`proxy.ts`, `app/_lib/supabase-middleware.ts`):**
- Purpose: Passive Supabase session refresh and coarse route protection.
- Matcher: Runs on all paths except `_next/static`, `_next/image`, `favicon.ico`, and image extensions (`svg|png|jpg|jpeg|gif|webp`).
- Behavior: Calls `supabase.auth.getUser()`; redirects unauthenticated `/account*` requests to `/login`, and authenticated `/login` or `/register` requests to `/account`.

**Presentation / Server Component Layer (`app/**/page.tsx`, server components in `app/_components/`):**
- Purpose: Fetch data, validate URL params, enforce canonical query strings, and compose client islands inside `<Suspense>`.
- Examples: `app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`, `app/_components/property-highlights.tsx`, `app/_components/property-types/property-list.tsx`, `app/_components/property-detail/rooms-list.tsx`.

**Interactive Client Layer (`"use client"` modules):**
- Purpose: Forms, popovers, calendars, room selection, drawers/sheets, optimistic UI, scroll-aware header.
- Note: `app/_components/header.tsx` inspects `usePathname()` and `window.scrollY` to toggle transparent styling on `/` and `/stays/greenmist*`.
- Note: `app/_components/booking-bar.tsx` mounts a sticky bottom bar into `document.body` via `createPortal` when a room is selected.

**Data & Server Action Layer (`app/_lib/`):**
- `app/_lib/supabase.ts`: Singleton `@supabase/supabase-js` client initialized with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Does not carry user session cookies.
- `app/_lib/supabase-server.ts`: Async per-request `@supabase/ssr` client wired to Next.js `cookies()` (`setAll` catches errors thrown inside Server Components because `proxy.ts` handles cookie writes).
- `app/_lib/supabase-middleware.ts`: Request/response cookie-bridged `@supabase/ssr` client used solely by `proxy.ts`.
- `app/_lib/supabase-client.ts`: Browser `@supabase/ssr` factory (`createBrowserClient`) — **currently unused** across the repository.
- `app/_lib/data-service.ts`: Central read/insert module backed by `supabase.ts` (anon client). No `"use server"` or `"server-only"` guard.
  - Active functions: `getProperties`, `getProperties2`, `getPropertyDetails`, `getRoomTypes2`, `getAddOns`, `getCheckoutRoom`, `createBooking`, `bookingExist`, `existingBookedRooms`.
  - Unused/legacy functions: `getRoomTypes`, `getRoomDetails`, `checkAvailability`, `checkAvailabilityByProperty`.
- `app/_lib/auth.ts` (`"use server"`): Auth mutations (`handleLogin`, `handleRegister`, `handleUpdate`, `handlePasswordChange`, `handleLogout`) plus `getUserData()` read helper. Uses `supabase-server.ts`.
- `app/_lib/booking-actions.ts` (`"use server"`):
  - `createBookingAction`: Validates core fields and `numAdults <= 10`, generates `GM-XXXXXX` code via `nanoid/non-secure`, sets `status = "unconfirmed"`, `isPaid = false`, `guestId = null`, calls `createBooking()`, and redirects to `/booking-success/${booking_code}`.
  - `deleteReservationAction`: Checks `supabase.auth.getUser()` via `supabase-server.ts`, hard-deletes from `bookings` matching `id` and `email = user.email`.
  - `updateReservation`: Checks `supabase.auth.getUser()` via `supabase-server.ts`, updates `bookings` matching `id` and `email = user.email`, calls `revalidatePath("/account/reservations")`.

**UI Primitives (`components/ui/`, `lib/utils.ts`):**
- Purpose: shadcn/ui (`radix-maia` style, `stone` base color) components composed over `radix-ui`, `react-day-picker`, `vaul`, and `sonner`.

## Data Flow

### Primary Booking Flow

1. **Search initiation (`/`):** `Hero` (`app/_components/hero.tsx`) calls `getValidDates()` and renders client `BookingStrip` with `navigateToPage="stays"`. `useBookingSearch.handleAvailabilitySearch()` (`app/_components/useBookingSearch.ts:34-61`) writes `checkIn`, `checkOut`, `adults`, `kids` (deleting `room`) and navigates via `router.push('/stays?...')`.
2. **Property discovery (`/stays`):** `app/stays/page.tsx:39-63` sanitizes params (`sanitizeCheckoutQuery` imported from `app/checkout/page.tsx`), validates dates (`getValidDates`), and redirects to the canonical URL if mismatched. `PropertyGrid` (`app/_components/property-types/property-list.tsx:24`) calls `getProperties2()` → Supabase RPC `get_available_properties`. Each `PropertyCard` links to `/stays/${slug}?checkIn=...&checkOut=...&adults=...&kids=...`.
3. **Room selection (`/stays/[propertySlug]`):** `app/stays/[propertySlug]/page.tsx` fetches `getPropertyDetails(propertySlug)`, validates/canonicalizes search params, and streams `RoomsList`. `RoomsList` runs `getRoomTypes2()` (RPC `get_available_rooms`) and `getAddOns()` in parallel (`app/_components/property-detail/rooms-list.tsx:41-50`), checks room capacity with `distributeGuestsInRooms()`, and resolves `selectedRoom`.
4. **Selection & Drawer:** Clicking a `RoomCard` invokes `useRoomSelection.toggleRoomSelect()` (`app/_components/property-detail/useRoomSelection.ts:14-27`), updating `?room=<slug>&showBooking=true` via `router.replace(..., { scroll: false })`. `BookingSheet` opens when `?showBooking=true`; `useDrawerInfo` (`app/_components/booking-drawer/use-drawer-info.ts`) tracks selected add-on slugs in local React state, computes `roomTotal`, `addonsTotal`, 18% GST (`taxes`), and `grandTotal`, and navigates to `/checkout?...` with `addons` comma-separated.
5. **Checkout (`/checkout`):** `app/checkout/page.tsx:108-159` fetches `getCheckoutRoom()` (RPC `get_checkout_room_data`), `getAddOns()`, and `getUserData()` in parallel, checks `roomsRequired <= rooms_remaining` (redirecting back to `/stays/[propertySlug]?...&showBooking=true` if exceeded), and canonicalizes the URL. Client `CheckoutPage` initializes a `useReducer` form (`app/_components/checkout/checkout.tsx:100-108`) with `userData` (or `"John Doe"` / `"testuser101@gmail.com"` defaults when unauthenticated), binds `checkoutData` to `createBookingAction`, and submits the `<form>`.
6. **Booking Creation & Confirmation (`/booking-success/[reference]`):** `createBookingAction` inserts via `createBooking()` (`app/_lib/data-service.ts:165-174`) and redirects to `/booking-success/GM-XXXXXX`. The confirmation page calls `bookingExist(reference)` to render property/room details, totals, and links to `/account/reservations`.

### Authenticated Reservation Management Flow

1. Request to `/account/reservations` passes through `proxy.ts` → `updateSession()` which verifies the user and refreshes cookies.
2. `app/account/reservations/page.tsx` creates an SSR client (`supabase-server.ts`), reads `user?.user_metadata?.email`, and queries `bookings` + `addOns` in parallel.
3. **Cancel:** `ReservationsList` (`app/_components/account/reservations-list.tsx`) removes the card immediately via `useOptimistic` inside `startTransition`, calls `deleteReservationAction(id)`, and reports outcome via `sonner` `toast`.
4. **Modify:** `ReservationCard` pushes `?update=<booking_code>` via `window.history.pushState`. `UpdateReservation` (`app/_components/account/update-reservation.tsx`) opens a `Sheet`, lets the user change dates/guests/add-ons, checks room capacity by calling `existingBookedRooms()` **directly from the client** (`app/_lib/data-service.ts:190`), and submits changes via Server Action `updateReservation(payload)`.

### Supabase RPC Inventory

| RPC Name | Wrapper Function | Called From |
|----------|------------------|-------------|
| `get_available_properties` | `getProperties2(checkIn, checkOut)` | `app/_components/property-types/property-list.tsx` |
| `get_available_rooms` | `getRoomTypes2(propertyId, checkIn, checkOut, guestCount)` | `app/_components/property-detail/rooms-list.tsx` |
| `get_checkout_room_data` | `getCheckoutRoom(checkIn, checkOut, roomSlug)` | `app/checkout/page.tsx` |
| `check_rooms_availability` | `checkAvailability(...)` | Unused |
| `available_rooms2` | `checkAvailabilityByProperty(...)` | Unused |

## Key State, Hooks & Abstractions

**`useBookingSearch` (`app/_components/useBookingSearch.ts`):**
- Holds draft `dateFrom`, `dateTo`, and `guestCount` (`{ adults, kids }`) in `useState`.
- On search submit, builds `URLSearchParams` (sets `checkIn`, `checkOut`, `adults`, `kids`; deletes `room`). Uses `router.push` when `navigateToPage` targets another route (`/` → `/stays`), otherwise `router.replace(..., { scroll: false })`.

**`useRoomSelection` (`app/_components/property-detail/useRoomSelection.ts`):**
- Derives `isRoomSelected` from `searchParams.get("room") === roomSlug && isRoomAvailable`.
- Toggles `room` and sets `showBooking=true` when selecting a room; removes `room` when re-clicking the selected room. Updates URL with `router.replace(..., { scroll: false })`.

**`useDrawerInfo` (`app/_components/booking-drawer/use-drawer-info.ts`):**
- Derives `isOpen` strictly from `searchParams.get("showBooking") === "true"`.
- Stores `selectedAddons` (`string[]` of slugs) in local `useState` (not persisted to URL until checkout navigation).
- Computes `roomTotal`, `addonsTotal`, 18% GST (`taxes`), and `grandTotal` inside `useMemo`.
- Builds checkout query string in `handleProceedToCheckout()` and calls `router.push('/checkout?...')`.

**`booking-strip-context` (`app/_components/booking-strip/booking-strip-context.tsx`):**
- Defines `BookingContext`, `BookingProvider`, and `useBooking()`.
- **Dead abstraction:** `BookingProvider` is imported in `app/layout.tsx:6` but never rendered in JSX, and `useBooking()` is not imported anywhere. URL search params replaced it as the booking state mechanism.

**Shared Domain Logic (co-located in page files):**
- `distributeGuestsInRooms(adults, kids, max_adults, max_kids)`, `sanitizeCheckoutQuery(query)`, and `buildCheckoutUrl(data)` live in `app/checkout/page.tsx` and are imported by `app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`, `app/_components/property-detail/rooms-list.tsx`, `app/_components/booking-drawer/booking-drawer.tsx`, and `app/_components/account/update-reservation.tsx`.
- `formatCurrency(amount)` lives in `app/booking-success/[reference]/page.tsx` and is imported by `booking-drawer.tsx` and `checkout.tsx`.

## Auth & Session Boundaries

- **Session refresh & gating:** `proxy.ts` invokes `updateSession()` (`app/_lib/supabase-middleware.ts`) on every non-static request. It calls `supabase.auth.getUser()` to validate/refresh tokens and writes updated cookies onto the `NextResponse`.
  - Unauthenticated access to `/account*` → redirects to `/login`.
  - Authenticated access to `/login` or `/register` → redirects to `/account`.
- **Authenticated mutations:** `deleteReservationAction`, `updateReservation`, `handleUpdate`, and `handlePasswordChange` re-verify `supabase.auth.getUser()` via `app/_lib/supabase-server.ts` and scope database operations to `user.id` (`profiles`) or `user.email` (`bookings`).
- **Unauthenticated booking path:** `/checkout` and `createBookingAction` do **not** require authentication. When signed out, `getUserData()` returns `{ email: undefined, full_name: undefined }`, and `createBookingAction` inserts with `guestId: null` using the stateless anon client (`app/_lib/supabase.ts`). Reservations appear in `/account/reservations` later by matching `bookings.email`.
- **Email claim mismatch:** `app/account/page.tsx:18` and `app/account/reservations/page.tsx:41` read `user?.user_metadata?.email`, whereas `app/_lib/auth.ts` and `app/_lib/booking-actions.ts` read `user.email`.
- **Client-side DB call:** `app/_components/account/update-reservation.tsx:50` imports `existingBookedRooms` from `app/_lib/data-service.ts`, which uses the anon `supabase` singleton directly in the browser to query `roomType` and `bookings`.

## Architectural Constraints & Anti-Patterns

- **Global / module singletons:** `app/_lib/supabase.ts` exports a module-level anon `createClient()` singleton shared across server reads, `createBooking()`, and the client-side `existingBookedRooms()` call.
- **No `"server-only"` boundary on `data-service.ts`:** Because `app/_lib/data-service.ts` mixes server-oriented reads (`notFound()` in `getRoomDetails`) with a client-imported helper (`existingBookedRooms`), it cannot be safely marked `"server-only"`.
- **Cross-route imports from `page.tsx` files:** Client components (`booking-drawer.tsx`, `checkout.tsx`, `update-reservation.tsx`) import helper functions (`distributeGuestsInRooms`, `formatCurrency`) directly from App Router page modules instead of `app/_utils/`.
- **Stale `revalidatePath` & unpersisted checkout fields:**
  - `deleteReservationAction` (`app/_lib/booking-actions.ts:100`) calls `revalidatePath('/account/reservation')` (singular) instead of `'/account/reservations'`.
  - `CheckoutSummaryCard` (`app/_components/checkout/checkout.tsx:293-307`) omits `numKids` and `add_ons` from `checkoutData` when calling `createBookingAction`.
- **Unwrapped `useSearchParams()`:** `BookingStrip` uses `useSearchParams()` on `/` (`app/page.tsx` → `Hero` → `BookingStrip`) without a surrounding `<Suspense>` boundary, which affects static prerendering in Next.js App Router.
- **Hardcoded initial checkout values:** `app/_components/checkout/checkout.tsx:66-71` initializes unauthenticated guest fields with `"John"`, `"Doe"`, and `"testuser101@gmail.com"`.
- **Next.js 16 `params` typing mismatch:** `app/stays/[propertySlug]/page.tsx:32` types `params: { propertySlug: string }` even though it awaits `params` (unlike `app/booking-success/[reference]/page.tsx:18`, which types `Promise<{ reference: string }>`).
- **Duplicate/missing assets & routes:** `app/experiences/page.tsx:41` references `/images/experiences-hero.jpg` (absent from `public/`); `app/_components/booking-strip/booking-strip.tsx` uses `useBookingSearch` while `booking-strip-context.tsx` remains unused.

## Error Handling & Cross-Cutting Concerns

**Error Handling:**
- Server read failures in `app/_lib/data-service.ts` inconsistently either `throw new Error(...)` (caught by `app/error.tsx`), `console.error` and return `[]`/`null`/`0`, or call `notFound()` (`getRoomDetails`, `booking-success/[reference]/page.tsx`).
- Server Actions return `{ success: boolean, error?: string, message?: string }` objects for form actions (`auth.ts`, `updateReservation`, `deleteReservationAction`), except `createBookingAction`, which throws on error and redirects on success.
- Client mutation feedback uses `sonner` toasts (`ReservationsList`, `UpdateReservation`) or inline error banners (`LoginForm`, `SignupForm`, `UpdateUser`, `UpdatePassword`).

**Logging:**
- `console.log` / `console.error` only — no structured logger or error reporting SDK (noted as a placeholder comment in `app/error.tsx:15-17`).

**Validation:**
- Date query parameters validated via `getValidDates()` (`app/_utils/validation.ts`) using strict ISO regex `/^\d{4}-\d{2}-\d{2}$/`.
- Guest/room counts sanitized via `sanitizeCheckoutQuery()` and `distributeGuestsInRooms()` (`app/checkout/page.tsx`).
- Auth forms perform manual string/length checks inside Server Actions (`app/_lib/auth.ts`); no schema validation library (e.g., Zod) is installed.

**Theming & Images:**
- Light/dark theme managed by `next-themes` (`ThemeProvider` with `attribute="class"`, `defaultTheme="system"`) in `app/layout.tsx`, styled via OKLCH CSS variables in `app/globals.css`.
- Remote images whitelisted in `next.config.ts` (`dqazelmiyucotzhxejyg.supabase.co/storage/v1/object/public/property-images/**`, `lh3.googleusercontent.com`, `images.pexels.com`) and prefixed via `NEXT_PUBLIC_SUPABASE_BASE_IMG_URL`.

---

*Architecture analysis: 2026-12-28*
