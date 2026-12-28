"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ChevronDown,
  Calendar01Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useSearchParams } from "next/navigation";
import {
  addDays,
  addYears,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isValid,
  startOfDay,
  startOfMonth,
} from "date-fns";
import useBookingSearch from "../useBookingSearch";
import { DateField } from "./date-field";
import { GuestSelector } from "./guest-selector";
import {
  DEFAULT_ADULTS,
  DEFAULT_KIDS,
} from "@/app/_lib/constants";
import { PrimaryButton } from "../Buttons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function BookingStrip({
  defaultCheckIn,
  defaultCheckOut,
  navigateToPage,
  showRetreatSelect = false,
  retreats = [],
  fullWidth = false,
}: {
  defaultCheckIn: Date;
  defaultCheckOut: Date;
  navigateToPage?: string;
  showRetreatSelect?: boolean;
  retreats?: { name: string; slug: string }[];
  fullWidth?: boolean;
}) {
  const searchParams = useSearchParams();
  const [openFrom, setOpenFrom] = useState(false);
  const [openTo, setOpenTo] = useState(false);
  const [isSearchUpdated, setIsSearchUpdated] = useState(false);
  const [selectedRetreat, setSelectedRetreat] = useState<string>("all");

  const defaultGuests = {
    adults: Number(searchParams.get("adults")) || DEFAULT_ADULTS,
    kids: Number(searchParams.get("kids")) || DEFAULT_KIDS,
  };

  const today = startOfDay(new Date());
  const startMonth = startOfMonth(today);
  const endMonth = endOfMonth(addYears(today, 2));
  const {
    dateFrom,
    dateTo,
    setDateFrom,
    setDateTo,
    guestCount,
    updateGuestCount,
    handleAvailabilitySearch,
  } = useBookingSearch(
    defaultCheckIn,
    defaultCheckOut,
    defaultGuests,
    navigateToPage,
  );
  const minCheckOut = dateFrom
    ? addDays(startOfDay(dateFrom), 1)
    : addDays(today, 1);
  const isSearchButtonDisabled =
    !dateFrom ||
    !dateTo ||
    !isValid(new Date(dateFrom)) ||
    !isValid(new Date(dateTo)) ||
    guestCount?.adults <= 0;

  function handleIsSearchUpdated() {
    setIsSearchUpdated(true);
    setTimeout(() => {
      setIsSearchUpdated(false);
    }, 1000);
  }

  const nightCount =
    dateFrom && dateTo && isValid(dateFrom) && isValid(dateTo)
      ? differenceInCalendarDays(dateTo, dateFrom)
      : 0;

  return (
    <div
      className={cn(
        "w-full mx-auto",
        fullWidth
          ? "max-w-none"
          : showRetreatSelect
            ? "max-w-5xl"
            : "max-w-4xl",
      )}
    >
      <div
        className="
    flex flex-col lg:flex-row items-stretch gap-0 overflow-hidden
    rounded-2xl
    bg-secondary/90 dark:bg-card/95
    backdrop-blur-xl
    border border-border/60
    shadow-lg
    shadow-black/5 dark:shadow-black/30
  "
      >
        {showRetreatSelect && (
          <DateField
            label="Retreat"
            tagFor="retreat-select"
            icon={
              <HugeiconsIcon
                icon={Location01Icon}
                size={14}
                color="currentColor"
                strokeWidth={1.5}
              />
            }
          >
            <Select value={selectedRetreat} onValueChange={setSelectedRetreat}>
              <SelectTrigger
                id="retreat-select"
                className="w-full justify-between font-medium text-base h-auto py-1 px-2 border-0 bg-transparent shadow-none rounded-md text-card-foreground hover:bg-stone-200/75 dark:bg-transparent dark:hover:bg-muted focus-visible:ring-1"
              >
                <SelectValue placeholder="All Retreats" />
              </SelectTrigger>
              <SelectContent align="start">
                <SelectItem value="all">All Retreats</SelectItem>
                {retreats.map((retreat) => (
                  <SelectItem key={retreat.slug} value={retreat.slug}>
                    {retreat.name.replace(/^GreenMist\s+/i, "")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </DateField>
        )}

        <DateField
          label="Check-in"
          tagFor="date-from"
          icon={
            <HugeiconsIcon
              icon={Calendar01Icon}
              size={14}
              color="currentColor"
              strokeWidth={1.5}
            />
          }
        >
          <Popover open={openFrom} onOpenChange={setOpenFrom}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                id="date-from"
                className="w-full justify-between font-normal text-base h-auto py-1 px-2  text-card-foreground hover:bg-stone-200/75 dark:hover:bg-muted"
              >
                <span className="font-medium">
                  {dateFrom ? format(dateFrom, "MMM d, yyyy") : "Pick a date"}
                </span>
                <HugeiconsIcon
                  icon={ChevronDown}
                  size={18}
                  color="currentColor"
                  strokeWidth={1.5}
                  className="text-muted-foreground"
                />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto overflow-hidden p-0 rounded-2xl border border-border/70 dark:border-white/10 shadow-2xl"
              align="start"
            >
              <Calendar
                mode="single"
                selected={dateFrom}
                defaultMonth={dateFrom ?? today}
                startMonth={startMonth}
                endMonth={endMonth}
                disabled={{ before: today }}
                captionLayout="dropdown"
                onSelect={(date) => {
                  setDateFrom(date);
                  setOpenFrom(false);
                  setDateTo(undefined);
                  setOpenTo(true);
                }}
              />
            </PopoverContent>
          </Popover>
        </DateField>

        <DateField
          label="Check-out"
          tagFor="date-to"
          icon={
            <HugeiconsIcon
              icon={Calendar01Icon}
              size={14}
              color="currentColor"
              strokeWidth={1.5}
            />
          }
          meta={
            nightCount > 0 ? (
              <span className="text-[10px] uppercase tracking-wider font-medium text-muted-foreground whitespace-nowrap tabular-nums">
                {nightCount === 1 ? "1 night" : `${nightCount} nights`}
              </span>
            ) : undefined
          }
        >
          <Popover open={openTo} onOpenChange={setOpenTo}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                id="date-to"
                className="w-full justify-between font-normal text-base h-auto py-1 px-2  text-card-foreground hover:bg-stone-200/75 dark:hover:bg-muted"
              >
                <span className="font-medium">
                  {dateTo ? format(dateTo, "MMM d, yyyy") : "Select date"}
                </span>
                <HugeiconsIcon
                  icon={ChevronDown}
                  size={18}
                  color="currentColor"
                  strokeWidth={1.5}
                  className="text-muted-foreground"
                />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto overflow-hidden p-0 rounded-2xl border border-border/70 dark:border-white/10 shadow-2xl"
              align="start"
            >
              <Calendar
                mode="single"
                selected={dateTo}
                defaultMonth={dateTo ?? minCheckOut}
                startMonth={startOfMonth(minCheckOut)}
                endMonth={endMonth}
                captionLayout="dropdown"
                onSelect={(date) => {
                  setDateTo(date);
                  setOpenTo(false);
                }}
                disabled={{ before: minCheckOut }}
              />
            </PopoverContent>
          </Popover>
        </DateField>

        {/* Guests */}
        <GuestSelector
          guestCount={guestCount}
          updateGuestCount={updateGuestCount}
        />

        {/* Search Button */}
        {/* <div className="p-4 lg:p-3 flex items-center justify-center lg:justify-end">
          <Button
            className="w-full lg:w-48 h-full p-4 lg:py-0 rounded-lg text-base font-semibold gap-2 cursor-pointer brightness-90 disabled:brightness-50"
            size="lg"
            disabled={isSearchButtonDisabled}
            onClick={() => {
              handleIsSearchUpdated();
              handleAvailabilitySearch(dateFrom, dateTo, guestCount);
            }}
          >
            {isSearchUpdated ? (
              <HugeiconsIcon
                icon={Loading02Icon}
                size={20}
                color="currentColor"
                strokeWidth={2}
                className="animate-spin"
              />
            ) : (
              <HugeiconsIcon
                icon={Search}
                size={20}
                color="currentColor"
                strokeWidth={2}
              />
            )}

            {isSearchUpdated ? "Searching..." : "Search Stays"}
          </Button>
        </div> */}
        <div className="p-4 lg:p-3 flex items-center justify-center lg:justify-end">
          <PrimaryButton
            isDisabled={isSearchButtonDisabled}
            clickFn={() => {
              handleIsSearchUpdated();
              handleAvailabilitySearch(
                dateFrom,
                dateTo,
                guestCount,
                showRetreatSelect ? selectedRetreat : undefined,
              );
            }}
            isPending={isSearchUpdated}
          />
        </div>
      </div>
    </div>
  );
}
