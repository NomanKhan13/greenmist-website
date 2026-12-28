# Codebase Concerns

**Analysis Date:** 2026-12-28

> Every finding below is classified by severity (**High** / **Medium** / **Low**) with exact file paths, line numbers, concrete impact, and recommended remediation. Analysis covers source, config, and public assets (`.env.local` is intentionally unread; existence only noted).

---

## Tech Debt

### **[High]** Illegal Non-Route Exports from `page.tsx` Files
- **Issue:** Helper functions and types are exported from App Router `page.tsx` files and imported across server/client modules, which violates Next.js App Router route export rules during production `next build` validation.
  - `app/checkout/page.tsx:13-89` exports `BookingDataProps`, `distributeGuestsInRooms`, `sanitizeCheckoutQuery`, and `buildCheckoutUrl`. Imported by `app/stays/page.tsx:5`, `app/stays/[propertySlug]/page.tsx:7`, `app/_components/checkout/checkout.tsx:23`, `app/_components/booking-drawer/booking-drawer.tsx:26`, `app/_components/property-detail/rooms-list.tsx:6`, and `app/_components/account/update-reservation.tsx:53`.
  - `app/booking-success/[reference]/page.tsx:23-28` exports `formatCurrency`. Imported by `app/_components/checkout/checkout.tsx:25` and `app/_components/booking-drawer/booking-drawer.tsx:27`.
  - `app/account/reservations/page.tsx:5-34` exports `ReservationProp`. Imported by `app/_components/account/reservation-card.tsx:2`, `app/_components/account/reservations-list.tsx:4`, and `app/_components/account/update-reservation.tsx:51`.
- **Impact:** `next build` type generation rejects invalid named exports from route files; couples client components to server route modules.
- **Fix approach:** Move shared domain helpers (`distributeGuestsInRooms`, `sanitizeCheckoutQuery`, `buildCheckoutUrl`) to `app/_utils/booking.ts`, `formatCurrency` to `app/_utils/format.ts`, and shared types (`BookingDataProps`, `ReservationProp`, `RoomDetails`, `AddOnProps`) to `app/_lib/types.ts`.

### **[High]** Client Component Imports Server-Aware Data Service (`next/headers`)
- **Issue:** `app/_components/account/update-reservation.tsx:52` (a `"use client"` component) imports `existingBookedRooms` from `app/_lib/data-service.ts`. Line 4 of `app/_lib/data-service.ts` imports `createClient` from `app/_lib/supabase-server.ts` (which imports `next/headers`). Even though `createClient` is unused inside `data-service.ts`, it pulls a server-only module into the client import graph.
- **Impact:** Production bundling / module-graph checks risk failing with `next/headers` client-import errors; also executes Supabase queries directly from the browser using the anon client.
- **Fix approach:** Remove the unused `createClient` import in `app/_lib/data-service.ts:4`, mark `data-service.ts` with `import "server-only"`, and move reservation availability checks into a Server Action in `app/_lib/booking-actions.ts`.

### **[Medium]** Template Leftover Files, Dead Code, and Unused Assets
- **Issue:** Multiple shadcn starter files, Next.js starter assets, unused components, and unreferenced utilities remain in the repository:
  - **Template/demo components (never imported):** `components/example.tsx` (53 lines), `components/component-example.tsx` (465 lines, includes an unoptimized external Unsplash `<img>` at lines 85–90).
  - **Starter icons/SVGs (never imported):** `app/vercel.ico` (25,931 bytes, alongside `app/icon.svg`), `public/next.svg`, `public/window.svg`, `public/vercel.svg`.
  - **Unused high-resolution public images:** `public/hero-bg.jpg` (4.03 MB) and `public/hero-bg-2.jpg` (6.00 MB) are unreferenced (`app/_components/hero.tsx:2` uses `public/gm-hero-bg.jpg`).
  - **Unused `components/ui/` primitives:** `components/ui/drawer.tsx` (sole consumer of `vaul`), `components/ui/sonner.tsx` (`app/layout.tsx:9` imports `Toaster` directly from `"sonner"` instead of `@/components/ui/sonner`).
  - **Example-only `components/ui/` primitives (only referenced by `components/component-example.tsx`):** `components/ui/alert-dialog.tsx`, `components/ui/combobox.tsx` (sole consumer of `@base-ui/react` and `components/ui/input-group.tsx`), `components/ui/dropdown-menu.tsx`, `components/ui/input-group.tsx`, `components/ui/select.tsx`, `components/ui/textarea.tsx`.
  - **Unused app modules & exports:** `app/_components/booking-strip/booking-strip-context.tsx` (literally logs `"Is this used anywhere?"` at line 46; only imported unused in `app/layout.tsx:6`), `app/_utils/icon-map.ts`, `app/_lib/supabase-client.ts`, `getRoomTypes`, `getRoomDetails`, `checkAvailability`, and `checkAvailabilityByProperty` in `app/_lib/data-service.ts`.
  - **Commented-out duplicate file:** `components/ui/sheet.tsx:1-148` contains an entire commented-out copy of the component above the active implementation starting at line 149.
  - **Large commented-out blocks & dead code:** `app/_lib/booking-actions.ts:32-39` (commented idempotency check, leaving unused `bookingExist` import on line 3), `app/_components/booking-strip/booking-strip.tsx:14-15,201-229` (unused icons & commented button), `app/_components/booking-drawer/use-drawer-info.ts:9,98-105` (unused `customAlphabet` import & commented booking code generation), `app/_components/checkout/checkout.tsx:29,429-433` (unused `SUPABASE_IMG_BASE_URL` & dead hidden `<input name="userDetailsStr">`), `app/stays/page.tsx:10` (unused `GreenMistLoaderMini`), `app/_components/account/update-reservation.tsx:41-48` (unused `Field*` imports).
  - **Duplicate loading screens:** `app/loading.tsx` and `app/stays/[propertySlug]/loading.tsx` are byte-for-byte identical.
  - **Duplicate loader components:** `app/_components/greenmist-loader.tsx` and `app/_components/greenmist-loader-mini.tsx` duplicate markup (and both use `<h1>Loading</h1>` and non-existent Tailwind class `text-foreground-secondary`).
- **Impact:** Inflates bundle/repo size, obscures active architecture, and misleads contributors into editing dead code (e.g., `booking-strip-context.tsx` or `components/ui/sonner.tsx`).
- **Fix approach:** Delete starter leftovers, unreferenced images, and dead modules; move or remove example-only UI primitives; delete lines 1–148 of `components/ui/sheet.tsx`; consolidate loaders into a single component accepting a `size` prop with `<p>`/`<span>` instead of `<h1>`.

### **[Medium]** Inconsistent Libraries and Duplicated Helpers
- **Issue:** Overlapping UI/utility packages are installed or mixed across the repo:
  - **Two headless UI libraries:** `package.json` includes both `"@base-ui/react": "^1.1.0"` (only used in `components/ui/combobox.tsx:4`) and `"radix-ui": "^1.4.3"` (used by all other `components/ui/*` primitives, matching `"style": "radix-maia"` in `components.json:3`).
  - **Two icon libraries:** `package.json` includes both `"lucide-react": "^0.562.0"` (0 imports in `app/` or `components/`) and `"@hugeicons/react"` / `"@hugeicons/core-free-icons"` (matching `"iconLibrary": "hugeicons"` in `components.json:13`).
  - **Unused installed packages:** `"motion": "^12.28.1"` (0 imports) and `"vaul": "^1.1.2"` (only used in unused `components/ui/drawer.tsx`).
  - **Mixed class-name helpers:** 8 files import `clsx` directly (`app/_components/header.tsx:9`, `app/_components/step-counter.tsx:1`, `app/_components/property-highlights.tsx:8`, `app/_components/property-detail/room-card.tsx:9`, `app/_components/property-types/property-card.tsx:8`, `app/_components/booking-drawer/booking-drawer.tsx:28`, `app/_components/checkout/checkout.tsx:26`, `app/_components/account/update-reservation.tsx:56`) instead of `cn` from `lib/utils.ts:4` (which combines `clsx` + `tailwind-merge`).
  - **Raw form elements vs shadcn primitives:** `app/_components/checkout/checkout.tsx:188-251` and `app/_components/account/form-field.tsx:18-32` render raw `<input>`/`<textarea>`/`<label>` instead of `components/ui/input.tsx`, `components/ui/field.tsx`, and `components/ui/label.tsx`.
  - **Duplicated UI/formatting helpers:** `SummaryRow` and `PriceRow` are copy-pasted across `app/_components/checkout/checkout.tsx:457-495`, `app/_components/booking-drawer/booking-drawer.tsx:299-341`, and `app/_components/account/update-reservation.tsx:118-167`. Currency formatting is implemented 3 different ways (`formatCurrency` in `app/booking-success/[reference]/page.tsx:23` and `app/_components/account/update-reservation.tsx:58`, `formatter` with decimals in `app/_components/property-highlights.tsx:13`, and inline `₹${x.toLocaleString()}` in `room-card.tsx`, `property-hero.tsx`, `booking-bar.tsx`, `booking-drawer.tsx`, `property-card.tsx`).
- **Impact:** Unnecessary dependency bloat, inconsistent styling/merge behavior, and diverging display/calculation logic across booking screens.
- **Fix approach:** Remove unused packages (`@base-ui/react`, `lucide-react`, `motion`, `vaul`) if unneeded; standardize on `cn()` from `lib/utils.ts` and shadcn form components; extract shared `SummaryRow`, `PriceRow`, and `formatCurrency` helpers plus a single `TAX_RATE = 0.18` constant.

### **[Medium]** Verbose Debug Logging and Unresolved Comments in Production Code
- **Issue:** 30+ `console.log`/`console.error` calls and scratch comments exist across server actions, data fetching, and client components:
  - `app/_lib/auth.ts:91-92,97,99,107,144-145` (logs emails and full Supabase response/error objects in server actions).
  - `app/_lib/data-service.ts:21,24,60,105,121,143,162,176,208,222`.
  - `app/checkout/page.tsx:142-143`, `app/account/reservations/page.tsx:54,63`.
  - `app/_components/account/reservations-list.tsx:33`, `app/_components/booking-strip/guest-selector.tsx:33`, `app/_components/property-detail/rooms-list.tsx:66`, `app/_components/property-detail/useRoomSelection.ts:18`.
  - Inline scratch notes: `// MENTOR NOTE:` comments at `app/_components/account/update-reservation.tsx:35,65,204,246,290,643`; `// change later` and `// do this later` at `app/_lib/booking-actions.ts:43,56`.
  - `app/_lib/auth.ts:19,35,75,120` and `app/_lib/booking-actions.ts:151` use explicit `any` types.
- **Impact:** Leaks operational/PII details into server logs, adds noisy browser console output, and weakens TypeScript safety.
- **Fix approach:** Strip debug `console.log` calls, replace with a minimal structured server logger (omitting PII), type `useActionState` payloads explicitly, and use `unknown` + narrowing in `catch` blocks.

### **[Low]** Minor Config, Documentation, and Hygiene Issues
- **Issue:**
  - `next.config.ts:8` hardcodes Supabase hostname `dqazelmiyucotzhxejyg.supabase.co` instead of deriving it from `NEXT_PUBLIC_SUPABASE_URL`; `images.pexels.com` (`next.config.ts:15-19`) has zero references in the codebase.
  - `app/_lib/supabase.ts:4-5` names the publishable key variable `supabaseSecret` and retains a commented-out `NEXT_PUBLIC_SUPABASE_SECRET` reference (dangerous naming pattern; never prefix a secret key with `NEXT_PUBLIC_`).
  - `proxy.ts:14` excludes `favicon.ico` and image extensions, not `.ico` generally (e.g., `app/vercel.ico`).
  - `README.md:1` has a character encoding artifact (`ðŸ ¨` instead of `🏨`) and omits local setup/env/database RPC documentation.
  - No generated Supabase database types exist, forcing union types like `{ ... } | { ... }[] | null` in `app/account/reservations/page.tsx:15-33` and unchecked `any`-like RPC results across `app/_lib/data-service.ts`.
- **Impact:** Harder environment portability, developer confusion around keys/schema, and brittle hand-maintained DB types.
- **Fix approach:** Derive `next.config.ts` `remotePatterns` from env, remove unused `pexels.com`, rename `supabaseSecret` to `supabaseAnonKey`, generate types via `supabase gen types typescript`, and document required env vars and RPCs in `README.md`.

---

## Known Bugs

### **[High]** Booking Creation Drops `numKids` and Selected `add_ons`
- **Symptoms:** Bookings created through checkout never record selected children or the list of selected add-ons, even though add-on cost is included in `addOnsAtBooking` and `totalPriceAtBooking`.
- **Files:** `app/_components/checkout/checkout.tsx:46-63` (`ReservationData` type), `app/_components/checkout/checkout.tsx:289-302` (`checkoutData` payload), `app/_lib/booking-actions.ts:9-58`.
- **Trigger:** Select `kids > 0` and/or any add-on, proceed to `/checkout`, and submit the booking form.
- **Workaround:** None — persisted booking rows are permanently missing `numKids` and `add_ons` (which also corrupts future edits in `app/_components/account/update-reservation.tsx:207-210`).

### **[High]** Deleting a Reservation Revalidates the Wrong Path
- **Symptoms:** After cancelling a booking on `/account/reservations`, the optimistic removal succeeds on the server, then the deleted card reappears until a hard browser refresh.
- **Files:** `app/_lib/booking-actions.ts:95`.
- **Trigger:** Cancel any reservation from `/account/reservations`. Line 95 calls `revalidatePath("/account/reservation")` (singular) instead of `revalidatePath("/account/reservations")` (plural).
- **Workaround:** Manually reload the page.

### **[High]** Status Casing Mismatch Breaks Availability Subtraction
- **Symptoms:** Confirmed/unconfirmed bookings are never counted as occupied by `existingBookedRooms`.
- **Files:** `app/_lib/booking-actions.ts:41` (`const status = "unconfirmed"` lowercase) vs `app/_lib/data-service.ts:215` (`.eq("status", "CONFIRMED")` uppercase).
- **Trigger:** Any booking modification availability check via `existingBookedRooms`. (Verify whether PostgreSQL RPCs `get_available_properties`, `get_available_rooms`, and `get_checkout_room_data` share this mismatch.)
- **Workaround:** None — standardizing on a single enum/casing across schema, RPCs, and TypeScript is required.

### **[High]** Reservation Modification Checks Availability Against Stale Room Count & Allows `null` Pass-Through
- **Symptoms:** Increasing guest count (e.g., 2 to 10) checks availability against the *previous* `roomsCount` instead of the newly required room count. If a group exceeds room kid policy (`distributeGuestsInRooms` returns `null`), `availableRoomsCount >= Number(null)` evaluates `>= 0` as `true` and reports the dates available.
- **Files:** `app/_components/account/update-reservation.tsx:258-265` and `app/_components/account/update-reservation.tsx:289-294`.
- **Trigger:** Open the Modify Reservation sheet, increase guests so more rooms are required (or pick kids for a room with `maxKids === 0`), and click "Check Availability". `availabilityStatus` is `"idle"` before the check, so `roomsRequired` falls back to `reservation?.roomsCount`.
- **Workaround:** None.

### **[High]** Add-On Pricing Calculation Mismatch Between Checkout and Modification
- **Symptoms:** Non-daily (flat-fee) add-ons are charged **once** at checkout/drawer but multiplied by `roomsCount` during reservation modification.
- **Files:** `app/_components/checkout/checkout.tsx:277-281` & `app/_components/booking-drawer/use-drawer-info.ts:62-66` vs `app/_components/account/update-reservation.tsx:321-327`.
- **Trigger:** Book or modify a multi-room stay (`roomsCount > 1`) with any add-on where `isDailyPricing === false`.
- **Workaround:** None.

### **[High]** Profile Update Silently Drops Name Change When Email Also Changes, and Reads Stale `user_metadata.email`
- **Symptoms:** Changing both full name and email submits without updating `full_name`; account pages read `user?.user_metadata?.email` (which may be missing or stale after an email change) while server actions filter by `user.email`.
- **Files:** `app/_lib/auth.ts:93-110` (`if (email changed) ... else if (newName)`), `app/_lib/auth.ts:14` (`getUserData` reads `user_metadata.full_name` instead of `profiles.full_name`), `app/account/page.tsx:18`, `app/account/reservations/page.tsx:42`.
- **Trigger:** Edit both Full Name and Email in `/account` and submit; or update email and revisit `/account/reservations`.
- **Workaround:** Update name and email in two separate submissions; use `user.email` consistently and sync `full_name` to both `profiles` and auth metadata.

### **[High]** Hardcoded Test Guest Defaults & Missing Form Handling in Checkout
- **Symptoms:** Unauthenticated guests see `John Doe` / `testuser101@gmail.com` pre-filled in checkout. Empty required fields cause `createBookingAction` to silently return `undefined` with no user error. Unconfigured fallback image `https://placehold.net/default.svg` throws a Next.js Image runtime error when a room has no thumbnail.
- **Files:** `app/_components/checkout/checkout.tsx:67-72`, `app/_components/checkout/checkout.tsx:314`, `app/_components/property-detail/room-card.tsx:55`, `app/_lib/booking-actions.ts:15-21`.
- **Trigger:** Visit `/checkout` while logged out, or render a room with `thumbnail: null`.
- **Workaround:** Default guest form inputs to `""`, add `required` attributes and explicit validation responses, and add a local placeholder asset under `public/` or allowlist the fallback host in `next.config.ts`.

### **[Medium]** Broken Links and Missing Background Image (404s)
- **Symptoms:** Multiple navigation links and one hero background return 404.
  - Missing routes: `/contact` (`app/_components/footer.tsx:19`, `app/booking-success/[reference]/not-found.tsx:66`), `/faq` (`app/_components/footer.tsx:20`), `/privacy` (`app/_components/footer.tsx:73`), `/terms` (`app/_components/footer.tsx:79`).
  - Missing image: `/images/experiences-hero.jpg` referenced at `app/experiences/page.tsx:44` (no `public/images/` directory exists).
  - Dead stubs: `"Forgot your password?"` links to `href="#"` (`components/login-form.tsx:87`); `"Download Receipt"` links to `href="#"` (`app/booking-success/[reference]/page.tsx:206`).
- **Files:** As listed above.
- **Trigger:** Click any listed footer/support/receipt link or visit `/experiences`.
- **Workaround:** Implement the missing pages/flows or remove dead links, and replace `/images/experiences-hero.jpg` with an existing optimized image.

### **[Medium]** Booking Success Page Displays Wrong Rate Breakdown & Premature "Paid / Confirmed" Copy
- **Symptoms:** The price row shows total `basePriceAtBooking` as the nightly rate (`₹[total] x N nights`) and omits `roomsCount`. Heading says `"Reservation Confirmed"` and total says `"Amount Paid"` even though `createBookingAction` always persists `status = "unconfirmed"` and `isPaid = false`. Checkout's `PriceRow` also omits `roomsCount`.
- **Files:** `app/booking-success/[reference]/page.tsx:64,152-155,174`, `app/_components/checkout/checkout.tsx:385-388`, `app/_lib/booking-actions.ts:41-42`.
- **Trigger:** Complete any booking with `nights > 1` or `roomsCount > 1`.
- **Workaround:** Store `pricePerNightAtBooking` (or derive `basePriceAtBooking / (numNights * roomsCount)`), reflect real `status`/`isPaid` values, and display `x N rooms` when `roomsCount > 1`.

### **[Medium]** `useSearchParams()` Without `<Suspense>` Boundaries
- **Symptoms:** Next.js App Router requires client components calling `useSearchParams()` to be wrapped in `<Suspense>` during static rendering/build.
- **Files:** `components/login-form.tsx:29` (rendered in `app/(auth)/login/page.tsx`), `app/_components/booking-strip/booking-strip.tsx:36` (rendered in `app/_components/hero.tsx:40` on `/`), `app/_components/account/update-reservation.tsx:73` and `app/_components/account/reservation-card.tsx:32` (rendered in `app/account/reservations/page.tsx`).
- **Trigger:** Run `next build` on static routes (especially `/` and `/login`).
- **Workaround:** Wrap client consumers of `useSearchParams()` in `<Suspense>` boundaries or pass initial search params from Server Components.

### **[Medium]** Additional Functional & UI Bugs
- **Deselecting a room leaves booking drawer open:** `app/_components/property-detail/useRoomSelection.ts:22-24` deletes `room` param without deleting `showBooking`.
- **Literal `"undefined"` room slug:** `app/stays/[propertySlug]/page.tsx:52-54` calls `String(query?.["room"])`, turning `undefined` into `"undefined"`.
- **Zero-night same-day range selectable:** `app/_components/account/update-reservation.tsx:424` and `app/_components/booking-strip/booking-strip.tsx:182-186` allow `checkOut === checkIn` when `checkIn > today`.
- **Update drawer hides real errors & closes on failure:** `app/_components/account/update-reservation.tsx:354-359` ignores `result.error` / `result.message` and invokes `onCancel()` unconditionally.
- **Profile update gives zero success feedback:** `app/_components/account/update-user.tsx:18-22` renders `state?.error` but never renders `state?.message`.
- **Signup success button loops unauthenticated user to `/login`:** `components/signup-form.tsx:58` links to `/account` before email verification.
- **Update timestamp frozen at midnight:** `app/_components/account/update-reservation.tsx:346` sends `updatedAt: today` (`startOfDay`) instead of `new Date()`.
- **Sold-out badge mislabels inactive/capacity-rejected rooms:** `app/_components/property-detail/room-card.tsx:39-48` displays `"Sold out for these dates"` even when `room.is_active === false` or `roomsRequired === null`.
- **Disabled `<Button asChild>` still navigable:** `app/_components/property-types/property-card.tsx:138-145` passes `disabled` onto `<Link>` (`<a>`), which ignores HTML `disabled` for keyboard/assistive navigation.
- **`UpdateReservation` ignores `selectedAddons` changes in `hasModifications`:** `app/_components/account/update-reservation.tsx:196-200` only compares dates and guests (doesn't check whether add-ons changed).
- **`not-found.tsx` expects unsupported prop:** `app/booking-success/[reference]/not-found.tsx:13` accepts `reference?: string`, which Next.js never passes to `not-found.tsx`.
- **Nested interactive HTML:** `app/booking-success/[reference]/not-found.tsx:58-74` places `<button>` inside `<Link>`.
- **Invalid `aria-valuenow` & Tailwind typos:** `app/_components/step-counter.tsx:19` hardcodes `aria-valuenow={50}` even at step 2; `app/_components/header.tsx:35` writes `support-[backdrop-filter]` instead of `supports-[backdrop-filter]`; `app/_components/footer.tsx:68` passes `stroke="1.5"` instead of `strokeWidth={1.5}` to `HugeiconsIcon`; `app/_components/hero.tsx:32` uses invalid `leading-tighter`.
- **Hydration & layout bugs:** `app/layout.tsx:33` omits `suppressHydrationWarning` while using `next-themes` `ThemeProvider`; `app/_components/booking-bar.tsx:12` gates `createPortal` on `typeof document === "undefined"`; `app/_components/template.tsx` sits inside `RootLayout` so it never re-mounts on route change; `components/signup-form.tsx:31-32` spreads `{...props}` on both wrapper `<div>` and `<Card>`.

---

## Security Considerations

### **[High]** Client-Controlled Pricing, Totals, Status, and Mass Assignment in Server Actions
- **Risk:** Attackers can invoke `createBookingAction` or `updateReservation` directly with forged `basePriceAtBooking`, `addOnsAtBooking`, `totalPriceAtBooking`, `numNights`, or `roomsCount` (e.g., booking a luxury stay for `₹0`). In `updateReservation`, passing the raw `payload` object into `.update(payload)` allows mass assignment of extra fields at runtime (e.g., `isPaid: true`, `status: "confirmed"`, `email`, `guestId`) unless blocked by Supabase column privileges or RLS.
- **Files:** `app/_lib/booking-actions.ts:9-58` (`createBookingAction`) and `app/_lib/booking-actions.ts:100-149` (`updateReservation`, specifically line 132 `.update(payload)`).
- **Current mitigation:** Only `numAdults > 10` (`booking-actions.ts:29`) and basic auth/email equality (`booking-actions.ts:90,134`) are checked; `createBookingAction` performs no auth check and writes via the anonymous client (`app/_lib/data-service.ts:170`).
- **Recommendations:** Recompute `numNights`, `roomsCount`, `basePriceAtBooking`, `addOnsAtBooking`, taxes, and `totalPriceAtBooking` strictly on the server from DB rows (`roomType` and active `addOns`); validate with `zod`; explicitly allowlist fields passed to `.insert()` / `.update()`; enforce `check_in >= today`, `check_out > check_in`, guest capacity, and 1-adult-per-2-children rules server-side.

### **[High]** Booking Availability Race Condition & Non-Atomic Writes
- **Risk:** Availability is checked on page render or client click before `createBookingAction` / `updateReservation` inserts or updates the `bookings` row, with no transaction, row lock, or database exclusion/capacity constraint verified in code. Concurrent submissions can double-book the last room.
- **Files:** `app/checkout/page.tsx:112-151`, `app/_lib/booking-actions.ts:52`, `app/_lib/booking-actions.ts:130-134`, `app/_components/account/update-reservation.tsx:267-350`.
- **Current mitigation:** Client-side disablement and checkout redirect only.
- **Recommendations:** Move booking creation and modification into atomic PostgreSQL RPC functions (`SECURITY INVOKER` or carefully scoped `SECURITY DEFINER`) that lock the target `roomType` row (`FOR UPDATE`), re-verify remaining capacity for `[check_in, check_out)`, compute authoritative totals, and insert/update in a single transaction.

### **[High]** Public Enumeration & PII Exposure on `/booking-success/[reference]`
- **Risk:** `bookingExist` queries `SELECT *` from `bookings` using the anonymous client (`app/_lib/supabase.ts`) without verifying user ownership. Combined with non-cryptographic 6-character codes (`nanoid/non-secure` in `app/_lib/booking-actions.ts:2,23-27`), booking codes can be guessed/brute-forced to expose guest names, emails, dates, and observations—depending on Supabase RLS configuration (not present in this repo).
- **Files:** `app/_lib/booking-actions.ts:2,23-27`, `app/_lib/data-service.ts:180-190`, `app/booking-success/[reference]/page.tsx:33-34`.
- **Current mitigation:** None in application code (relies entirely on unversioned Supabase RLS policies; note `createBooking` also uses the anon client, suggesting `bookings` may allow broad anonymous insert/select).
- **Recommendations:** Switch booking codes to CSPRNG (`nanoid` default, 10–12+ chars) or a separate opaque signed token/UUID for confirmation URLs; require authentication matching `guestId`/`email` (or a short-lived signed cookie/token issued at creation); stop using `SELECT *` and restrict returned columns; version Supabase schema & RLS policies in `supabase/migrations/`.

### **[Medium]** Bookings Linked by Mutable Email & Hardcoded Demo Credentials
- **Risk:**
  - `createBookingAction` hardcodes `guestId = null` (`app/_lib/booking-actions.ts:43`). Reservations are matched solely by `email` (`app/account/reservations/page.tsx:46`, `app/_lib/booking-actions.ts:90,134`). A user who books before registering (or changes email) loses/gains access unpredictably; if email confirmation is ever relaxed, account takeover of guest bookings becomes possible.
  - Hardcoded demo credentials (`try102@gmail.com` / `try102201`) are committed in source and displayed publicly at `components/login-form.tsx:44-57`.
- **Files:** `app/_lib/booking-actions.ts:43,90,134`, `app/account/reservations/page.tsx:46`, `components/login-form.tsx:44-57`.
- **Current mitigation:** Supabase Auth email verification on signup (`app/_lib/auth.ts:57-61`).
- **Recommendations:** Associate authenticated bookings with `user.id` (`guestId`) and enforce RLS on `guest_id = auth.uid()`; guard demo credentials behind a `NEXT_PUBLIC_DEMO_MODE` flag or remove before production launch.

### **[Medium]** Weak Auth Validation & Server Log PII Leakage
- **Risk:**
  - `handlePasswordChange` (`app/_lib/auth.ts:120-155`) lacks the 8-character minimum and confirm-password check enforced in `handleRegister` (`app/_lib/auth.ts:44-54`).
  - `handleUpdate` (`app/_lib/auth.ts:91-107`) logs old/new emails and full responses; `handlePasswordChange` (`app/_lib/auth.ts:144-145`) logs password update response/error objects.
  - No rate limiting on login/register/booking creation Server Actions.
  - `app/account/page.tsx:11-15` and `app/account/reservations/page.tsx:37-42` don't explicitly guard `if (!user)` (relying solely on `proxy.ts:43-47` redirects).
- **Files:** `app/_lib/auth.ts:44-54,91-107,120-155`, `app/account/page.tsx:11-15`, `app/account/reservations/page.tsx:37-42`.
- **Current mitigation:** Middleware redirects unauthenticated requests to `/login` (`app/_lib/supabase-middleware.ts:43-47`).
- **Recommendations:** Add consistent `zod` validation and password-strength checks; remove PII logs; add explicit `if (!user) redirect("/login")` defense-in-depth in Server Components; configure Supabase Auth rate limits / bot protection (e.g., Turnstile/hCaptcha).

### **[Low]** Missing Security Headers & Unversioned RLS
- **Risk:** `next.config.ts` defines no HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), and there is no `supabase/` directory documenting RLS policies or constraints.
- **Files:** `next.config.ts`, repository root (no `supabase/` folder).
- **Current mitigation:** Default Next.js/Vercel headers only.
- **Recommendations:** Add baseline security headers in `next.config.ts` `headers()` and commit SQL schema/RLS migrations.

---

## Performance Bottlenecks & SEO Concerns

### **[High]** Massive Unoptimized Local Images (~49 MB in `public/`)
- **Problem:** Source PNG/JPG assets committed in `public/` total **49.18 MB**:
  - `public/about-us.png`: **9.30 MB**
  - `public/valley-trek.png`: **8.48 MB**
  - `public/tea-walk.png`: **7.72 MB**
  - `public/private-dining.png`: **7.37 MB**
  - `public/hero-bg-2.jpg`: **6.00 MB** (unused)
  - `public/about-us-hero.png`: **5.30 MB**
  - `public/hero-bg.jpg`: **4.03 MB** (unused)
  - `public/gm-hero-bg.jpg`: **0.98 MB**
- **Files:** `public/*`, `app/estate/page.tsx:1-2,13,69`, `app/experiences/page.tsx:1-3,68`, `app/_components/hero.tsx:2,12`.
- **Cause:** Raw uncompressed PNGs/JPEGs checked into Git; `sharp` optimizes on demand at runtime, increasing cold-start image processing time, repo clone size, and serverless cache footprint.
- **Improvement path:** Delete unused `hero-bg.jpg` and `hero-bg-2.jpg`; convert remaining images to AVIF/WebP resized to max display width (e.g., 1920–2400px hero, 1200–1600px cards, target < 300–500 KB each).

### **[Medium]** Missing `sizes` Attribute on `next/image` `fill` Images
- **Problem:** Browsers default to `sizes="100vw"` for `fill` images without `sizes`, causing oversized image downloads on multi-column grids and cards.
- **Files:** `app/_components/hero.tsx:12`, `app/_components/property-detail/property-hero.tsx:25`, `app/_components/property-detail/room-card.tsx:55`, `app/_components/property-types/property-card.tsx:64`, `app/_components/checkout/checkout.tsx:314`, `app/booking-success/[reference]/page.tsx:78`, `app/estate/page.tsx:13,69`, `app/experiences/page.tsx:68`. (Only `app/_components/property-highlights.tsx:48` sets `sizes`.)
- **Cause:** `sizes` prop omitted when using `fill`.
- **Improvement path:** Add accurate responsive `sizes` props (e.g., `(max-width: 1024px) 100vw, 50vw` for two-column cards; `64px` for the 64×64 success thumbnail).

### **[Medium]** Accidental Sequential Fetching (`await` Inside `Promise.all`) & Waterfall
- **Problem:** `await` is placed inside `Promise.all([...])` arrays, forcing sequential round trips before `Promise.all` even runs.
  - `app/account/reservations/page.tsx:68-71`: `Promise.all([await getBookings(), await getAddOns()])`.
  - `app/_components/property-detail/rooms-list.tsx:44-50`: `Promise.all([await getRoomTypes2(...), getAddOns()])`.
  - `app/checkout/page.tsx:111-121`: `getUserData()` runs sequentially *after* `Promise.all`.
- **Files:** As listed above.
- **Cause:** Misplaced `await` keywords inside promise arrays.
- **Improvement path:** Remove inner `await` keywords and include `getUserData()` inside `Promise.all`.

### **[Medium]** SEO & Metadata Gaps
- **Problem:**
  - Single static global `metadata` in `app/layout.tsx:23-26` (no `metadataBase`, OpenGraph, Twitter cards, canonical URLs, or lowercase typo `"munnar"`).
  - Zero per-route `metadata` or `generateMetadata` on `/stays`, `/stays/[propertySlug]`, `/estate`, `/experiences`, `/account`, `/checkout`, `/booking-success/[reference]`.
  - Missing `app/sitemap.ts` and `app/robots.ts`.
  - `/stays` and `/stays/[propertySlug]` redirect bare URLs to today's dynamic query-string URL (`app/stays/page.tsx:61-63`, `app/stays/[propertySlug]/page.tsx:65-71`), hurting search engine indexing/caching.
  - Multiple `<h1>` tags possible on pages containing `GreenMistLoader` / `GreenMistLoaderMini` (`app/_components/greenmist-loader.tsx:15`, `app/_components/greenmist-loader-mini.tsx:15`).
  - `app/layout.tsx:11,33` loads `Geist` (`--font-geist-sans`) without using it, and `app/globals.css:10` sets self-referential `--font-sans: var(--font-sans);`.
  - `app/stays/page.tsx:77` uses static `<Suspense key="/stays">` so the skeleton won't re-trigger on query-string changes.
- **Files:** `app/layout.tsx`, `app/globals.css`, `app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`, `app/_components/greenmist-loader*.tsx`.
- **Improvement path:** Add `metadataBase`, OpenGraph, route-level `generateMetadata`, `app/sitemap.ts`, and `app/robots.ts`; render default dates server-side without HTTP redirects on `/stays`; key `<Suspense>` by search params; fix font CSS variables.

### **[Low]** Fake Search Loading Delay & Non-Memoized Environment Guards
- **Problem:** `app/_components/booking-strip/booking-strip.tsx:66-70` uses a hardcoded `setTimeout(..., 1000)` instead of `useTransition` for search pending feedback. Also `NEXT_PUBLIC_SUPABASE_BASE_IMG_URL` is read in 3 files (`app/_components/property-highlights.tsx:11`, `app/_components/property-detail/property-hero.tsx:7`, `app/_components/property-types/property-card.tsx:10`, plus `app/booking-success/[reference]/page.tsx:30`) with no startup validation — producing `"undefined..."` image URLs if unset.
- **Files:** Listed above.
- **Improvement path:** Wire `useTransition` around `router.push`/`router.replace`, and centralize a validated `getStorageImageUrl(path)` helper.

---

## Fragile Areas

### **Reservation Modification Flow**
- **Files:** `app/_components/account/update-reservation.tsx` (654 lines), `app/_lib/booking-actions.ts:100-158`, `app/_lib/data-service.ts:192-228`.
- **Why fragile:** Combines client-side URL sheet state, stale `roomsRequired` math, non-atomic DB writes, client-supplied pricing, server-module import (`data-service.ts`), flat add-on multiplication mismatch, status casing mismatch, and error swallowing.
- **Safe modification:** Extract pricing & availability logic into shared pure helpers + server-only RPC actions before changing UI behavior.
- **Test coverage:** None.

### **URL-Driven Booking Funnel & Canonical Redirects**
- **Files:** `app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`, `app/checkout/page.tsx`, `app/_components/booking-strip/booking-strip.tsx`, `app/_components/booking-drawer/use-drawer-info.ts`, `app/_components/property-detail/useRoomSelection.ts`.
- **Why fragile:** Three pages redirect if query string formatting differs from `canonicalUrl`; `sanitizeCheckoutQuery` clamps `adults <= 20` while `createBookingAction` throws for `numAdults > 10` (and `GuestSelector` has no max cap at all!). `window.history.pushState` in `reservation-card.tsx:39` mixes inconsistently with `router.replace`/`router.push`.
- **Safe modification:** Centralize query parsing, limits (`MAX_ADULTS`, `MAX_KIDS`), and URL builders in `app/_utils/booking.ts`.
- **Test coverage:** None.

### **Inconsistent Error Handling Across `data-service.ts` and Server Actions**
- **Files:** `app/_lib/data-service.ts`, `app/_lib/booking-actions.ts`, `app/account/reservations/page.tsx`, `app/_components/property-detail/rooms-list.tsx`.
- **Why fragile:** Error contracts differ in every function: some throw (`getProperties`, `getAddOns`), some return `[]` (`getProperties2`), some return `0` (`existingBookedRooms` on `roomError`), some return `undefined` (`getRoomTypes2` -> causes `rooms-list.tsx:54` `roomTypes.find` crash; `existingBookedRooms` on `bookingError`), some return `null` (`getCheckoutRoom`, `getBookings`). Server actions mix `{ success, error }`, `{ success, message }`, `throw Error`, and silent `return;`.
- **Safe modification:** Standardize on explicit discriminated unions (`{ ok: true, data } | { ok: false, error }`) for Server Actions and throw/handle errors cleanly in Server Components so `app/error.tsx` catches them.
- **Test coverage:** None.

### **Hardcoded Property Slugs, Filenames, and Business Rules**
- **Files:** `app/_components/header.tsx:17` (`pathname.startsWith("/stays/greenmist")`), `app/_components/property-types/property-card.tsx:23-27` (`getBadgeText`), `app/_components/property-highlights.tsx:43` (`stay.thumbnail === "gm-hill-webp.webp"`), `app/_components/checkout/checkout.tsx:28` (`TAXES_RATE = 0.18`), `app/_lib/data-service.ts:96` (1-adult-per-2-kids rule).
- **Why fragile:** Adding a new property, renaming a thumbnail, or updating GST/tax rates requires hunting through multiple files.
- **Safe modification:** Move property badge/focus metadata into the `properties` DB table and tax/occupancy rules into a single config module.
- **Test coverage:** None.

---

## Scaling Limits

### **Client-Unbounded Booking & Date Queries**
- **Current capacity:** Designed for 3 properties in Munnar with small room counts and low concurrent traffic.
- **Limit:** `app/account/reservations/page.tsx:46-52` fetches all bookings with no pagination or ordering; `app/_lib/data-service.ts:6-12` fetches `properties` with `SELECT *` and no caching (`unstable_cache` / `revalidate`); `app/_lib/booking-actions.ts` has no rate limiting or idempotency guard (`nanoid/non-secure` 6-char code collision space is 32⁶ ≈ 1.07B with no retry loop on unique constraint violation).
- **Scaling path:** Add pagination/ordering on reservations, cache read-heavy catalog queries (`properties`, `roomType`, `addOns`) with tag-based revalidation, add retry-on-conflict or UUID/longer CSPRNG codes, and enforce rate limits on mutations.

---

## Dependencies at Risk

### **`@base-ui/react`, `lucide-react`, `motion`, `vaul`**
- **Risk:** Installed in `package.json` but unused by active app routes (`@base-ui/react` only in example-only `combobox.tsx`; `vaul` only in unused `drawer.tsx`; `lucide-react` and `motion` have 0 imports). Increases install surface and dependency-audit churn.
- **Impact:** Minor security/maintenance overhead and developer confusion about which primitives/icons to use.
- **Migration plan:** Remove unused dependencies from `package.json` and lockfile.

### **`next` `16.1.3` / `react` `19.2.3` With `radix-ui` `1.4.3` & `proxy.ts`**
- **Risk:** Uses Next.js 16 `proxy.ts` convention and React 19; `app/stays/[propertySlug]/page.tsx:35` still types `params: { propertySlug: string }` instead of `Promise<{ propertySlug: string }>`, and multiple `page.tsx` files export non-route helpers.
- **Impact:** Strict build-time checks or minor upgrades can break builds immediately.
- **Migration plan:** Fix `params` typing and relocate non-route exports before upgrading Next/React.

---

## Missing Critical Features

- **Payment Integration:** `createBookingAction` sets `isPaid = false` (`app/_lib/booking-actions.ts:42`) with no payment gateway, webhook handler, or invoice/receipt generator (`Download Receipt` is a `#` link).
- **Cancellation Policy & Soft-Cancel Workflow:** Trust UI promises `"Free cancellation up to 48h"`, yet `deleteReservationAction` (`app/_lib/booking-actions.ts:87-91`) hard-deletes rows immediately with no confirmation dialog, status transition (`"cancelled"`), or 48-hour check.
- **Password Reset Flow:** `"Forgot your password?"` (`components/login-form.tsx:87`) is a dead `#` link; no `/forgot-password` or `/auth/callback` route exists (also needed for Supabase email verification / OAuth / email-change confirmation links!).
- **Supabase Email Verification & Auth Callback Route:** No `app/auth/callback/route.ts` or `app/auth/confirm/route.ts` exists to exchange PKCE tokens for email confirmation or email updates.
- **Support, Legal & Informational Pages:** `/contact`, `/faq`, `/privacy`, and `/terms` are linked in footer/not-found pages but unimplemented.
- **Database Migrations & RLS Version Control:** No `supabase/` migrations, seed scripts, or RPC definitions are checked into Git, making environments non-reproducible and RLS unverifiable.
- **Error Monitoring:** `app/error.tsx:16-20` contains only a `console.error` placeholder with no Sentry/monitoring integration.

---

## Test Coverage Gaps

No test framework is installed or configured in `package.json` (`scripts` only contains `dev`, `build`, `start`, `lint`). There are **0 test files** in the repository.

### **Critical Booking & Pricing Math**
- **What's not tested:** `distributeGuestsInRooms`, `sanitizeCheckoutQuery`, `buildCheckoutUrl`, `getValidDates`, nightly/room/add-on/tax calculations across checkout, drawer, and reservation modification.
- **Files:** `app/checkout/page.tsx:25-95`, `app/_utils/validation.ts`, `app/_components/checkout/checkout.tsx:274-286`, `app/_components/booking-drawer/use-drawer-info.ts:56-77`, `app/_components/account/update-reservation.tsx:312-331`.
- **Risk:** Silent over/under-charging (already manifesting in the flat add-on `roomsCount` bug and `null` guest-limit bug).
- **Priority:** High

### **Server Actions & Auth Flows**
- **What's not tested:** `createBookingAction`, `updateReservation`, `deleteReservationAction`, `handleLogin`, `handleRegister`, `handleUpdate`, `handlePasswordChange`, and `proxy.ts` / `updateSession` route guards.
- **Files:** `app/_lib/booking-actions.ts`, `app/_lib/auth.ts`, `app/_lib/supabase-middleware.ts`, `proxy.ts`.
- **Risk:** Regressions in authorization, pricing integrity, dropped fields (`numKids`, `add_ons`), and broken path revalidation.
- **Priority:** High

### **End-to-End Booking & Account Management Journeys**
- **What's not tested:** Search → select property → select room → booking drawer → checkout → booking success → login → edit reservation → cancel reservation.
- **Files:** `app/stays/**`, `app/checkout/page.tsx`, `app/booking-success/**`, `app/(auth)/**`, `app/account/**`.
- **Risk:** Broken links, 404 images, hydration errors, and broken optimistic updates go unnoticed until manual testing.
- **Priority:** Medium

### **Component & Accessibility Rendering**
- **What's not tested:** Error/empty states (`RoomNotAvailable`, `GuestLimitExceedForRoom`, empty `PropertyGrid`, empty `ReservationsList`), keyboard accessibility of disabled links/buttons, and `<Suspense>` fallbacks.
- **Files:** `app/_components/**`, `components/**`.
- **Risk:** Runtime crashes on empty/error API responses (`roomTypes.find` on `undefined`) and a11y regressions.
- **Priority:** Low

---

*Concerns audit: 2026-12-28*
