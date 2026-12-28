# External Integrations

**Analysis Date:** 2026-12-28

## APIs & External Services

**Backend-as-a-Service (Supabase):**
- Supabase (PostgreSQL database, PostgREST API, Auth, Storage) — Primary and only backend service.
  - SDK/Clients: `@supabase/ssr` (`^0.10.0`, locked `0.10.2`) and `@supabase/supabase-js` (`^2.91.0`, locked `2.103.0`).
  - Configured project host (referenced in `next.config.ts`): `dqazelmiyucotzhxejyg.supabase.co`.
  - Auth env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_BASE_IMG_URL`.
  - No `fetch()` calls to third-party REST/GraphQL APIs exist in `app/`, `components/`, or `lib/`.

**Fonts (Google Fonts via `next/font/google`):**
- Loaded at build time in `app/layout.tsx`:
  - `Figtree` (`subsets: ["latin"]`, CSS variable `--font-sans`)
  - `Geist` (`subsets: ["latin"]`, CSS variable `--font-geist-sans`)
  - `Geist_Mono` (`subsets: ["latin"]`, CSS variable `--font-geist-mono`)
- Mapped in `app/globals.css` inside `@theme inline`: `--font-sans: var(--font-sans)` and `--font-mono: var(--font-geist-mono)`.
- **Note:** `font-serif` is used extensively for editorial headings across pages (e.g., `app/account/page.tsx`, `app/estate/page.tsx`, `app/booking-success/[reference]/page.tsx`), but no serif font is imported via `next/font/google` or mapped to `--font-serif` in `app/globals.css`; browsers fall back to the default system serif stack.

**Third-Party Image URLs / Placeholders:**
- `https://placehold.net/default.svg` — Fallback thumbnail URL in `app/_components/checkout/checkout.tsx` (line 316) and `app/_components/property-detail/room-card.tsx` (line 55). **Not** listed in `next.config.ts` `images.remotePatterns`.
- `https://images.unsplash.com/...` — Present only in starter demo file `components/component-example.tsx` (line 86). **Not** listed in `next.config.ts` `images.remotePatterns`.
- `https://lh3.googleusercontent.com` and `https://images.pexels.com/**` — Allowed in `next.config.ts` `images.remotePatterns`, but unused in application code.

**Payments, Email & Analytics:**
- Payments (Stripe, Razorpay, etc.): Not detected — bookings insert with `isPaid = false` and `status = "unconfirmed"` (`app/_lib/booking-actions.ts`).
- Transactional Email (Resend, SendGrid, Nodemailer, etc.): Not detected — verification/email-change emails rely solely on Supabase Auth built-in emails (`app/_lib/auth.ts`).
- Analytics (PostHog, GA/gtag, etc.): Not detected.

## Data Storage

**Databases:**
- Supabase PostgreSQL accessed via four client modules:
  - `app/_lib/supabase.ts` — Shared anonymous/publishable client using `createClient` from `@supabase/supabase-js`; throws at module load if `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is missing. Used by `app/_lib/data-service.ts`.
  - `app/_lib/supabase-server.ts` — Cookie-aware async server client using `createServerClient` from `@supabase/ssr` and `cookies()` from `next/headers`. Ignores cookie writes inside Server Components (delegating refresh writes to middleware/proxy). Used by `app/_lib/auth.ts`, `app/_lib/booking-actions.ts`, `app/account/page.tsx`, `app/account/reservations/page.tsx` (and imported unused in `app/_lib/data-service.ts` line 4).
  - `app/_lib/supabase-middleware.ts` — Request/response cookie-syncing client using `createServerClient` from `@supabase/ssr`, invoked by `proxy.ts`.
  - `app/_lib/supabase-client.ts` — Browser client wrapper using `createBrowserClient` from `@supabase/ssr`; **currently unimported** anywhere in the repository.

**Tables Queried (via `.from()`):**

| Table | Operations | Call Sites |
|-------|------------|------------|
| `properties` | `SELECT *`, `SELECT * WHERE slug = ?` | `app/_lib/data-service.ts` (`getProperties`, `getPropertyDetails`) |
| `roomType` | `SELECT` joined with `properties!inner(slug)`, `SELECT totalRooms WHERE id = ?` | `app/_lib/data-service.ts` (`getRoomTypes`, `getRoomDetails`, `existingBookedRooms`) |
| `addOns` | `SELECT` column list or `SELECT *` | `app/_lib/data-service.ts` (`getAddOns`), `app/account/reservations/page.tsx` |
| `bookings` | `INSERT`, `SELECT` (by `booking_code`, by `email`, or `roomsCount.sum()`), `UPDATE` (by `id` + `email`), `DELETE` (by `id` + `email`) | `app/_lib/data-service.ts` (`createBooking`, `bookingExist`, `existingBookedRooms`), `app/_lib/booking-actions.ts` (`deleteReservationAction`, `updateReservation`), `app/account/reservations/page.tsx` |
| `profiles` | `SELECT full_name WHERE id = ?`, `UPDATE full_name WHERE id = ?` | `app/account/page.tsx`, `app/_lib/auth.ts` (`handleUpdate`) |

**PostgreSQL RPC Calls (via `supabase.rpc()` in `app/_lib/data-service.ts`):**

| RPC Function | Arguments | Wrapper | Active Caller |
|--------------|-----------|---------|---------------|
| `get_available_properties` | `p_check_in`, `p_check_out` | `getProperties2` | `app/_components/property-types/property-list.tsx` |
| `get_available_rooms` | `p_check_in`, `p_check_out`, `p_guest_count`, `p_property_id` | `getRoomTypes2` | `app/_components/property-detail/rooms-list.tsx` |
| `get_checkout_room_data` | `p_room_slug`, `p_check_in`, `p_check_out` | `getCheckoutRoom` | `app/checkout/page.tsx` |
| `check_rooms_availability` | `check_in_date`, `check_out_date`, `guest_count`, `target_room_type_id` | `checkAvailability` | Unused in current pages/components |
| `available_rooms2` | `check_in_date`, `check_out_date`, `guest_count`, `target_property_slug`, `target_room_type_id`, `target_room_type_slug` | `checkAvailabilityByProperty` | Unused in current pages/components |

Note: `getRoomTypes`, `getRoomDetails`, `checkAvailability`, and `checkAvailabilityByProperty` in `app/_lib/data-service.ts` are currently unreferenced outside `data-service.ts`.

Note on full SQL schema: A user-supplied DDL snapshot is documented in [DATABASE.md](DATABASE.md), covering active tables plus unqueried/legacy tables (`rooms`, `settings`, `guests`, `cabins`). Notably, `bookings.guestId` references `public.guests(id)` (not `auth.users(id)` / `public.profiles(id)`), `bookings.status` is unconstrained `text`, and money columns use `real` / `double precision`.

Note on client boundary: `app/_components/account/update-reservation.tsx` (`"use client"`) directly imports and invokes `existingBookedRooms` from `app/_lib/data-service.ts` (line 52, line 277), which pulls in both `app/_lib/supabase.ts` and the unused `app/_lib/supabase-server.ts` import in `data-service.ts` line 4.

**File Storage:**
- Supabase public Storage bucket: `property-images` on `https://dqazelmiyucotzhxejyg.supabase.co/storage/v1/object/public/property-images/**` (allowed in `next.config.ts`).
- Constructed by string concatenation (`${NEXT_PUBLIC_SUPABASE_BASE_IMG_URL}${thumbnail}`) in:
  - `app/_components/property-highlights.tsx`
  - `app/_components/property-types/property-card.tsx`
  - `app/_components/property-detail/property-hero.tsx`
  - `app/booking-success/[reference]/page.tsx`
  - Declared (unused) in `app/_components/checkout/checkout.tsx` (line 30).
- No upload/delete calls (`supabase.storage.*`) exist in this repository.
- Static local assets live in `public/`: `about-us-hero.png`, `about-us.png`, `gm-hero-bg.jpg`, `hero-bg-2.jpg`, `hero-bg.jpg`, `next.svg`, `private-dining.png`, `tea-walk.png`, `valley-trek.png`, `vercel.svg`, `window.svg`.

**Caching:**
- No external cache (Redis, Upstash, etc.) detected.
- Next.js cache invalidation via `revalidatePath` is called in Server Actions:
  - `app/_lib/auth.ts`: `revalidatePath("/account")`
  - `app/_lib/booking-actions.ts`: `revalidatePath("/account/reservations")` in `updateReservation`, and `revalidatePath("/account/reservation")` (singular typo relative to the `/account/reservations` route) in `deleteReservationAction`.

## Authentication & Identity

**Auth Provider:**
- Supabase Auth (email/password) via `@supabase/ssr` HTTP cookie sessions. No OAuth providers (Google, GitHub, etc.) are implemented in `app/_lib/auth.ts`, `components/login-form.tsx`, or `components/signup-form.tsx`.

**Server Actions (`app/_lib/auth.ts`, `"use server"`):**
- `getUserData()` — Calls `supabase.auth.getUser()` and returns `{ email, full_name }`.
- `handleLogin(prevState, formData)` — Calls `supabase.auth.signInWithPassword({ email, password })`; redirects to `/account`. Invoked by `components/login-form.tsx` via `useActionState`.
- `handleRegister(prevState, formData)` — Validates length (`>= 8`) and match; calls `supabase.auth.signUp({ email, password, options: { data: { full_name } } })`; checks `data.user.identities.length === 0` for duplicate email. Invoked by `components/signup-form.tsx` via `useActionState`.
- `handleUpdate(prevState, formData)` — Calls `supabase.auth.updateUser({ email })` if email changed, *else* updates `profiles.full_name` (mutually exclusive `if / else if` branch). Calls `revalidatePath("/account")`.
- `handlePasswordChange(prevState, formData)` — Calls `supabase.auth.updateUser({ current_password, password })`, then `supabase.auth.signOut()` and redirects to `/login?message=...`.
- `handleLogout()` — Calls `supabase.auth.signOut()` and redirects to `/login`.

**Middleware / Request Proxy (`proxy.ts` + `app/_lib/supabase-middleware.ts`):**
- Uses Next.js 16 `proxy.ts` export (`export async function proxy(request: NextRequest)`).
- Matcher: `"/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"` — runs on all non-static routes to refresh Supabase session tokens passively.
- Route guards in `updateSession` (`app/_lib/supabase-middleware.ts`):
  - Calls `supabase.auth.getUser()` to refresh expired sessions and sync response cookies/headers.
  - Unauthenticated requests to `/account*` redirect to `/login`.
  - Authenticated requests to `/login*` or `/register*` redirect to `/account`.

**Authorization & Ownership Scoping:**
- `app/_lib/booking-actions.ts` requires `supabase.auth.getUser()` for `deleteReservationAction` and `updateReservation`, scoping queries with `.eq("email", user.email)`.
- `app/account/reservations/page.tsx` filters bookings by `.eq("email", user?.user_metadata?.email)`.
- `app/_lib/booking-actions.ts` `createBookingAction` runs without requiring auth (`guestId = null`) and inserts via `app/_lib/data-service.ts` (`createBooking` using the publishable client).
- `README.md` notes Supabase Row Level Security (RLS) is enforced on the database side (not verifiable from this repository alone).

## Monitoring & Observability

**Error Tracking:**
- None configured — `app/error.tsx` contains commented placeholders mentioning Sentry/LogRocket (`// Log the error to an error reporting service (e.g., Sentry)`), with no SDK installed.

**Logs:**
- Standard `console.log` / `console.error` calls inside Server Actions, `app/_lib/data-service.ts`, `app/_lib/auth.ts`, `app/_lib/booking-actions.ts`, and `app/account/reservations/page.tsx`.

## CI/CD & Deployment

**Hosting:**
- Not explicitly configured in the repo (no `vercel.json`, `Dockerfile`, `netlify.toml`, or platform config). `.vercel` is listed in `.gitignore` and `app/vercel.ico` is present.

**CI Pipeline:**
- None detected (no `.github/` directory or workflow YAML files).

## Environment Configuration

**Environment variable names referenced in code** (values are NOT inspected or documented):

| Variable Name | Scope | Where Referenced | Purpose |
|---------------|-------|------------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | `app/_lib/supabase.ts:3`, `app/_lib/supabase-client.ts:5`, `app/_lib/supabase-middleware.ts:8`, `app/_lib/supabase-server.ts:8` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Client & Server | `app/_lib/supabase.ts:4`, `app/_lib/supabase-client.ts:6`, `app/_lib/supabase-middleware.ts:9`, `app/_lib/supabase-server.ts:9` | Supabase publishable (anon) API key |
| `NEXT_PUBLIC_SUPABASE_BASE_IMG_URL` | Client & Server | `app/_components/property-highlights.tsx:10`, `app/_components/property-types/property-card.tsx:10`, `app/_components/property-detail/property-hero.tsx:7`, `app/booking-success/[reference]/page.tsx:30`, `app/_components/checkout/checkout.tsx:30` (unused) | Base URL prefix concatenated with image filenames from Supabase Storage |
| `NEXT_PUBLIC_SUPABASE_SECRET` | Commented out | `app/_lib/supabase.ts:5` | Inactive commented-out reference only |
| `NODE_ENV` | Build / Runtime | `next.config.ts:5` | Built-in Node/Next env controlling `images.dangerouslyAllowLocalIP` |

**Secrets location:**
- `.env.local` exists at the repository root and is excluded from version control by `.env*` in `.gitignore`. Contents were not read.

## Webhooks & Callbacks

**Incoming:**
- None — No `app/api/` directory or `route.ts` route handlers exist in the repository.

**Outgoing:**
- None detected.

---

*Integration audit: 2026-12-28*
