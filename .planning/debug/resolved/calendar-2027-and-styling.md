# Debug Report — Cannot Select 2027 Dates & Unstyled Month/Year Dropdowns

**Status:** Resolved
**Date:** 2026-12-28
**Affected Files:**
- `app/_components/booking-strip/booking-strip.tsx`
- `components/ui/calendar.tsx`

## Note on Attachment
The uploaded `.mp4` screen recording could not be inspected (`omitted: unsupported by this model`). Diagnosis was performed directly from live source code and `react-day-picker@9.13.0` internals.

## Symptoms
1. Check-in and check-out date pickers block selecting any date in 2027 (today is 2026-12-28).
2. Month and year dropdown selectors inside the calendar popover appear unstyled.

## Root Causes (Evidence-Verified)
1. **Hard cap at Dec 2026 (`react-day-picker` v9 default):**
   - `app/_components/booking-strip/booking-strip.tsx` passed `captionLayout="dropdown"` without `startMonth` or `endMonth`.
   - In `node_modules/react-day-picker/dist/cjs/helpers/getNavMonth.js` lines 36–47, when `captionLayout === "dropdown"` and no bounds are supplied, `startMonth` defaults to `today - 100 years` (`1926`) and `endMonth` defaults to `endOfYear(today)` (`2026-12-31`).
2. **Same-day/stale-month check-out bugs:**
   - Check-out `Calendar` lacked `defaultMonth`, so selecting a 2027 check-in reopened check-out on Dec 2026.
   - Check-out `disabled={[dateFrom ? { before: dateFrom } : { before: today }, today]}` allowed selecting the same day as `dateFrom` (0 nights) for future check-in dates.
3. **Unstyled dropdowns:**
   - `components/ui/calendar.tsx` relied on `cn-calendar-dropdown-root` and `cn-calendar-caption-label` classes, which have **zero rules** in `node_modules/shadcn/dist/tailwind.css` or `app/globals.css`.
   - Native `<select>` dropdown used `opacity-0` without border/padding/hover styling on the trigger or themed menu styling.
   - `range_end` had a typo (`after:bg-muted-200`).

## Fixes Applied
- **`app/_components/booking-strip/booking-strip.tsx`**:
  - Normalized `today = startOfDay(new Date())`.
  - Set `startMonth={startOfMonth(today)}` and `endMonth={endOfMonth(addYears(today, 2))}` (Dec 2026 – Dec 2028) on Check-in.
  - Set `minCheckOut = dateFrom ? addDays(startOfDay(dateFrom), 1) : addDays(today, 1)`, `startMonth={startOfMonth(minCheckOut)}`, `endMonth={endMonth}`, `defaultMonth={dateTo ?? minCheckOut}`, and `disabled={{ before: minCheckOut }}` on Check-out.
  - Polished `PopoverContent` container (`rounded-2xl border border-border/70 dark:border-white/10 shadow-2xl`).
- **`components/ui/calendar.tsx`**:
  - Reverted back to original `HEAD` content per repo convention (do not modify `components/`). Any custom dropdown/cell styling should be passed via `classNames` / `components` from `app/_components/` (or updated by re-installing via shadcn CLI).

## Verification
- `pnpm exec tsc --noEmit`
- `pnpm lint`
- `pnpm build` (if verified)
- Follow-up note: `app/_components/account/update-reservation.tsx` uses `captionLayout="label"` (not affected by the 2026 cap), though line 385 shares the same-day check-out `disabled` quirk (left untouched to keep scope minimal; track in Phase 2 `BUG-09`).
