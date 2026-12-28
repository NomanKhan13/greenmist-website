# Technology Stack

**Analysis Date:** 2026-12-28

## Languages

**Primary:**
- TypeScript `^5` (locked `5.9.3` in `pnpm-lock.yaml`) — Used across App Router pages, Server Actions, components, utilities, `next.config.ts`, and `proxy.ts`. Configured with `"strict": true` in `tsconfig.json`.
- TSX / React `19.2.3` — Used for Server Components and Client Components under `app/` and `components/`.

**Secondary:**
- CSS (Tailwind CSS v4) — `app/globals.css` with `@theme inline` tokens, OKLCH custom properties, and `tw-animate-css` / `shadcn/tailwind.css` imports.
- JavaScript (ESM `.mjs`) — `eslint.config.mjs` and `postcss.config.mjs`.
- PostgreSQL / SQL (external, hosted on Supabase) — Database tables and RPC functions are called from `app/_lib/data-service.ts`, `app/_lib/auth.ts`, `app/_lib/booking-actions.ts`, `app/account/page.tsx`, and `app/account/reservations/page.tsx`. No SQL migration files or `supabase/` directory exist in this repository.

## Runtime

**Environment:**
- Node.js `v24.19.0` (observed local runtime); `@types/node` targets `^20` (locked `20.19.39`).
- Browser runtime for Client Components (`"use client"` modules) and `next/image` rendering.

**Package Manager:**
- pnpm `11.22.0` (observed local CLI).
- Lockfile: `pnpm-lock.yaml` present (`lockfileVersion: '9.0'`).
- Workspace config: `pnpm-workspace.yaml` present (single-package root workspace with build script restrictions).

## Frameworks

**Core:**
- Next.js `16.1.3` (exact pin in `package.json`) — App Router SSR/RSC framework, Server Actions, `next/font/google`, `next/image`, and Next.js 16 `proxy.ts` request proxy convention.
- React `19.2.3` & React DOM `19.2.3` (exact pins) — Uses React 19 `useActionState` in `components/login-form.tsx` and `components/signup-form.tsx`, and `createPortal` from `react-dom` in `app/_components/booking-bar.tsx`.

**Styling & Component System:**
- Tailwind CSS `^4` (locked `4.2.2`) via `@tailwindcss/postcss` `4.2.2`.
- shadcn `^3.7.0` (locked `3.8.5`) — Configured in `components.json` with `"style": "radix-maia"`, `"baseColor": "stone"`, `"rsc": true`, and `"iconLibrary": "hugeicons"`. Generated primitives live in `components/ui/`.

**Testing:**
- Not detected — No test runner (`vitest`, `jest`, `playwright`, `cypress`), test scripts, or `*.test.*` / `*.spec.*` files exist in the repository.

**Build/Dev:**
- ESLint `^9` (locked `9.39.4`) with flat config (`eslint.config.mjs`).
- `eslint-config-next` `16.1.3` (`core-web-vitals` and `typescript` presets).
- TypeScript `^5` (locked `5.9.3`).

## Key Dependencies

Versions show `package.json` specifiers alongside resolved versions in `pnpm-lock.yaml`.

### UI & Component Primitives

- `radix-ui` `^1.4.3` (locked `1.4.3`) — Headless accessible primitives backing `components/ui/` components (13 component files reference it, e.g., `components/ui/alert-dialog.tsx`, `components/ui/badge.tsx`, `components/ui/button-group.tsx`).
- `@base-ui/react` `^1.1.0` (locked `1.3.0`) — Used solely by `components/ui/combobox.tsx`.
- `@hugeicons/react` `^1.1.4` (locked `1.1.6`) — Primary icon renderer (32 source hits across `app/` and `components/ui/`, plus `app/_utils/icon-map.ts`).
- `@hugeicons/core-free-icons` `^3.1.1` (locked `3.3.0`) — Icon set matching `components.json` `"iconLibrary": "hugeicons"` (33 source hits).
- `class-variance-authority` `^0.7.1` (locked `0.7.1`) — Variant styling in `components/ui/badge.tsx`, `components/ui/button-group.tsx`, `components/ui/button.tsx`, and related primitives.
- `clsx` `^2.1.1` (locked `2.1.1`) — Conditional class joining (21 hits across `app/` and `lib/utils.ts`).
- `tailwind-merge` `^3.4.0` (locked `3.5.0`) — Used with `clsx` in `lib/utils.ts` (`cn()` helper).
- `shadcn` `^3.7.0` (locked `3.8.5`) — Provides `shadcn/tailwind.css` imported in `app/globals.css` (plus CLI tooling for `components/ui/`).
- `tw-animate-css` `^1.4.0` (locked `1.4.0`) — CSS animation utilities imported in `app/globals.css`; powers `animate-in`, `fade-in`, and `slide-in-from-*` classes (e.g., `app/_components/template.tsx`, `app/account/page.tsx`).
- `next-themes` `^0.4.6` (locked `0.4.6`) — `ThemeProvider` in `app/layout.tsx` (`attribute="class" defaultTheme="system" enableSystem`) and `useTheme` in `components/ui/sonner.tsx`.
- `react-day-picker` `^9.13.0` (locked `9.14.0`) — Calendar widget wrapped by `components/ui/calendar.tsx`.
- `sonner` `^2.0.7` (locked `2.0.7`) — Toast notifications. `app/layout.tsx` imports `Toaster` directly from `sonner` (not from `components/ui/sonner.tsx`).
- `vaul` `^1.1.2` (locked `1.1.2`) — Mobile drawer primitive wrapped by `components/ui/drawer.tsx`.
- `lucide-react` `^0.562.0` (locked `0.562.0`) — **Installed but unused** (0 imports across `app/`, `components/`, `lib/`, and `proxy.ts`).

### Backend, Database & Auth

- `@supabase/ssr` `^0.10.0` (locked `0.10.2`) — Cookie-aware Supabase clients in `app/_lib/supabase-server.ts`, `app/_lib/supabase-middleware.ts`, and `app/_lib/supabase-client.ts` (browser helper currently unimported).
- `@supabase/supabase-js` `^2.91.0` (locked `2.103.0`) — Base Supabase JS client in `app/_lib/supabase.ts` used by public/shared queries in `app/_lib/data-service.ts`.

### Motion & Animation

- `motion` `^12.28.1` (locked `12.38.0`) — **Installed but unused** (0 imports across `app/`, `components/`, `lib/`, and `proxy.ts`). Page and element transitions currently use CSS utility classes from `tw-animate-css` (e.g., `app/_components/template.tsx`) and Tailwind transition utilities.

### Utilities & Media

- `date-fns` `^4.1.0` (locked `4.1.0`) — Date formatting and arithmetic across 10 files (e.g., `app/checkout/page.tsx`, `app/stays/page.tsx`, `app/stays/[propertySlug]/page.tsx`, `app/booking-success/[reference]/page.tsx`, `app/_components/booking-drawer/use-drawer-info.ts`, `app/_components/account/update-reservation.tsx`).
- `nanoid` `^5.1.6` (locked `5.1.7`) — Uses `customAlphabet` from `nanoid/non-secure` in `app/_lib/booking-actions.ts` (generates `GM-XXXXXX` booking codes) and `app/_components/booking-drawer/use-drawer-info.ts`.
- `sharp` `^0.34.5` (locked `0.34.5`) — No direct source imports; included for Next.js `next/image` optimization. Note: native build execution is disabled in `pnpm-workspace.yaml` (`allowBuilds.sharp: false`, `ignoredBuiltDependencies: [sharp, unrs-resolver]`).

### Dev Tooling

- `@tailwindcss/postcss` `^4` (locked `4.2.2`) — PostCSS plugin for Tailwind v4.
- `@types/node` `^20` (locked `20.19.39`) — Node.js type definitions.
- `@types/react` `^19` (locked `19.2.14`) — React 19 type definitions.
- `@types/react-dom` `^19` (locked `19.2.3`) — React DOM type definitions.
- `eslint` `^9` (locked `9.39.4`) — Linter.
- `eslint-config-next` `16.1.3` — Next.js ESLint preset (Core Web Vitals + TypeScript).
- `tailwindcss` `^4` (locked `4.2.2`) — Utility CSS compiler.
- `typescript` `^5` (locked `5.9.3`) — Type checker (`noEmit: true`).

## Scripts

Defined in `package.json`:

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `next dev` | Start Next.js development server |
| `build` | `next build` | Build production bundle |
| `start` | `next start` | Serve built production app |
| `lint` | `eslint` | Run ESLint with `eslint.config.mjs` |

No `typecheck`, `test`, `format`, or database migration scripts are defined.

## Configuration

**Build & Next.js (`next.config.ts`):**
- Enables `images.dangerouslyAllowLocalIP` only when `process.env.NODE_ENV === "development"`.
- Configures `images.remotePatterns` for:
  - `https://dqazelmiyucotzhxejyg.supabase.co/storage/v1/object/public/property-images/**`
  - `https://lh3.googleusercontent.com` (no references found in app code)
  - `https://images.pexels.com/**` (no references found in app code)
- Restricts `images.qualities` to `[25, 50, 75, 90]`.

**TypeScript (`tsconfig.json`):**
- `target`: `"ES2017"`
- `lib`: `["dom", "dom.iterable", "esnext"]`
- `strict`: `true`, `allowJs`: `true`, `skipLibCheck`: `true`, `noEmit`: `true`, `isolatedModules`: `true`, `incremental`: `true`
- `module`: `"esnext"`, `moduleResolution`: `"bundler"`, `jsx`: `"react-jsx"`
- Path alias: `"@/*": ["./*"]`
- Next.js TS plugin enabled; includes `.next/types/**/*.ts` and `.next/dev/types/**/*.ts`.

**PostCSS (`postcss.config.mjs`):**
- Single plugin: `@tailwindcss/postcss: {}` (Tailwind CSS v4 zero-config CSS-first setup; no `tailwind.config.*` file).

**shadcn UI (`components.json`):**
- `style`: `"radix-maia"`
- `rsc`: `true`, `tsx`: `true`
- `tailwind.css`: `"app/globals.css"`, `tailwind.baseColor`: `"stone"`, `tailwind.cssVariables`: `true`, `tailwind.config`: `""`
- `iconLibrary`: `"hugeicons"`
- Aliases: `@/components`, `@/components/ui`, `@/lib`, `@/lib/utils`, `@/hooks` (note: no `hooks/` directory exists yet)
- `menuColor`: `"default"`, `menuAccent`: `"subtle"`, `registries`: `{}`

**ESLint (`eslint.config.mjs`):**
- Flat config via `defineConfig` from `eslint/config`.
- Extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.
- Explicitly ignores `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.

**pnpm Workspace (`pnpm-workspace.yaml`):**
- Single package root (`packages: [.]`).
- `allowBuilds`: `msw: false`, `sharp: false`, `unrs-resolver: false`.
- `ignoredBuiltDependencies`: `sharp`, `unrs-resolver`.

**Environment & Git Ignore:**
- `.env.local` file present at repository root (contains environment configuration; contents not inspected).
- `.gitignore` excludes `/node_modules`, `/.next/`, `/out/`, `/build`, `/coverage`, `.env*`, `.vercel`, `*.pem`, `*.tsbuildinfo`, and `next-env.d.ts`.

**UI Component Inventory (`components/ui/`):**
- 21 shadcn primitives: `alert-dialog.tsx`, `badge.tsx`, `button-group.tsx`, `button.tsx`, `calendar.tsx`, `card.tsx`, `checkbox.tsx`, `combobox.tsx`, `drawer.tsx`, `dropdown-menu.tsx`, `field.tsx`, `input-group.tsx`, `input.tsx`, `label.tsx`, `popover.tsx`, `scroll-area.tsx`, `select.tsx`, `separator.tsx`, `sheet.tsx`, `sonner.tsx`, `textarea.tsx`.
- Note: `components/component-example.tsx` and `components/example.tsx` are shadcn starter/example artifacts alongside active auth forms (`components/login-form.tsx`, `components/signup-form.tsx`).

## Platform Requirements

**Development:**
- Node.js compatible with Next.js 16 (local environment runs `v24.19.0`) and `pnpm` (`11.22.0`).
- Local `.env.local` supplying Supabase URL, publishable key, and storage image base URL (see `INTEGRATIONS.md`).
- Network access to Supabase project (`dqazelmiyucotzhxejyg.supabase.co`) and Google Fonts (during build/dev font fetching via `next/font/google`).

**Production:**
- No `Dockerfile`, `vercel.json`, or CI workflow files are present in the repository. `.gitignore` includes `.vercel` and `app/vercel.ico` exists, consistent with standard Next.js/Vercel deployment defaults, though no hosting platform is explicitly configured in code.
- Note: Because `pnpm-workspace.yaml` sets `allowBuilds.sharp: false`, verify `sharp` native binary availability in the target production build environment if using `next/image` optimization.

---

*Stack analysis: 2026-12-28*
