"use client";

// ================= IMPORTS =================
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  UserGroupIcon,
  Home04Icon,
  ArrowRight02Icon,
} from "@hugeicons/core-free-icons";
import {
  DEFAULT_ADULTS,
  DEFAULT_KIDS,
  TAX_RATE,
} from "@/app/_lib/constants";
import { AddOnProps, RoomDetails } from "@/app/_lib/types";
import useDrawerInfo from "./use-drawer-info";
import { useSearchParams } from "next/navigation";
import { distributeGuestsInRooms } from "@/app/_utils/booking";
import { formatCurrency } from "@/app/_utils/format";
import {
  PriceRow,
  SummaryRow,
} from "@/app/_components/booking-summary/row-primitives";
import clsx from "clsx";

const VISIBLE_ADDON_COUNT = 3;

// ================= MAIN COMPONENT =================
export default function BookingSheet({
  roomDetails,
  addOns = [],
  propertyName,
}: {
  roomDetails: RoomDetails;
  addOns: AddOnProps[];
  propertyName?: string;
}) {
  const [showAllAddons, setShowAllAddons] = useState(false);
  const searchParams = useSearchParams();
  const adults = Number(searchParams.get("adults")) || DEFAULT_ADULTS;
  const kids = Number(searchParams.get("kids")) || DEFAULT_KIDS;

  const roomsRequired =
    distributeGuestsInRooms(
      adults,
      kids,
      roomDetails?.max_adults,
      roomDetails?.max_kids,
    ) || 0;

  const {
    selectedAddons,
    formattedCheckIn,
    formattedCheckOut,
    nights,
    isOpen,
    toggleDrawer,
    toggleAddon,
    roomTotal,
    addonsTotal,
    taxes,
    grandTotal,
    handleProceedToCheckout,
  } = useDrawerInfo(roomDetails, addOns, adults, kids, roomsRequired);

  // early returns
  if (!roomDetails) {
    return (
      <Sheet open={isOpen} onOpenChange={toggleDrawer}>
        <RoomNotAvailable toggleDrawer={toggleDrawer} />
      </Sheet>
    );
  }
  if (roomsRequired === 0) {
    return (
      <Sheet open={isOpen} onOpenChange={toggleDrawer}>
        <GuestLimitExceedForRoom
          adults={adults}
          kids={kids}
          roomDetails={roomDetails}
          toggleDrawer={toggleDrawer}
        />
      </Sheet>
    );
  }

  const guestsLabel = `${adults} ${adults === 1 ? "Adult" : "Adults"}${
    kids > 0 ? `, ${kids} ${kids === 1 ? "Kid" : "Kids"}` : ""
  }`;
  const resolvedPropertyName = propertyName ?? roomDetails.property_name;
  const visibleAddons = showAllAddons
    ? addOns
    : addOns.slice(0, VISIBLE_ADDON_COUNT);
  const hiddenAddonCount = Math.max(0, addOns.length - VISIBLE_ADDON_COUNT);

  return (
    <Sheet open={isOpen} onOpenChange={toggleDrawer}>
      <SheetContent side="right" className="pt-2">
        {/* HEADER */}
        <SheetHeader>
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground mb-1">
            Confirm Details
          </span>
          <SheetTitle className="text-2xl md:text-3xl font-serif font-medium tracking-wide text-foreground">
            Your Stay.
          </SheetTitle>
        </SheetHeader>

        {/* SCROLLABLE BODY */}
        <ScrollArea className="flex-1 h-96">
          <div className="space-y-10 p-6">
            {/* 1. Trip Summary Card */}
            <div className="bg-secondary/30 dark:bg-card/20 rounded-2xl p-4 border border-border dark:border-white/[0.08] space-y-3.5">
              <SummaryRow
                icon={Calendar03Icon}
                label="Dates"
                labelClassName="text-xs"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-medium text-sm tabular-nums">
                      {formattedCheckIn} - {formattedCheckOut}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 tabular-nums">
                      {nights} {nights === 1 ? "Night" : "Nights"}
                    </span>
                  </span>
                }
              />
              <Separator className="bg-border/85 dark:bg-white/[0.08]" />
              <SummaryRow
                icon={UserGroupIcon}
                label="Guests"
                labelClassName="text-xs"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-medium text-sm tabular-nums">
                      {guestsLabel}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 tabular-nums">
                      {roomsRequired} {roomsRequired > 1 ? "Rooms" : "Room"}
                    </span>
                  </span>
                }
              />
              <Separator className="bg-border/85 dark:bg-white/[0.08]" />
              <SummaryRow
                icon={Home04Icon}
                label="Room"
                labelClassName="text-xs"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-serif text-base leading-snug">
                      {roomDetails.name}
                    </span>
                    {resolvedPropertyName && (
                      <span className="text-xs text-muted-foreground mt-0.5">
                        {resolvedPropertyName}
                      </span>
                    )}
                  </span>
                }
              />
            </div>

            {/* 2. Add-ons Selection */}
            {addOns.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h3 className="text-[11px] uppercase tracking-[0.15em] font-semibold text-muted-foreground">
                    Enhance Your Stay
                    {selectedAddons.length > 0 && (
                      <span className="text-foreground/75 dark:text-white/75 tabular-nums">
                        {" "}
                        · {selectedAddons.length} selected
                      </span>
                    )}
                  </h3>
                </div>

                <div className="space-y-3">
                  {visibleAddons.map((addon) => {
                    const isSelected = selectedAddons.includes(addon.slug);

                    return (
                      <label
                        key={addon.slug}
                        className={clsx(
                          "cursor-pointer group flex items-start gap-4 p-4 rounded-xl border transition-all duration-300",
                          isSelected
                            ? "border-primary/50 bg-primary/[0.06]"
                            : "bg-transparent border-border/80 dark:border-white/10 hover:bg-foreground/[0.02] dark:hover:bg-white/[0.025]",
                        )}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleAddon(addon.slug)}
                          className="mt-0.5 transition-all"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="grid grid-cols-[1fr_auto] gap-x-4 mb-1.5">
                            <h4 className="text-[15px] leading-snug font-serif text-foreground break-words">
                              {addon.name}
                            </h4>

                            <div className="text-right whitespace-nowrap">
                              <span className="text-sm font-medium text-foreground tabular-nums">
                                {formatCurrency(addon.price)}
                              </span>
                              <span className="text-[10.5px] text-muted-foreground uppercase tracking-[0.12em] ml-1.5">
                                {addon.isDailyPricing ? "/ night" : "/ stay"}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-muted-foreground leading-relaxed pr-2 sm:pr-6">
                            {addon.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {hiddenAddonCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAllAddons((prev) => !prev)}
                    className="mt-3 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    {showAllAddons
                      ? "Show fewer"
                      : `Show ${hiddenAddonCount} more add-on${hiddenAddonCount === 1 ? "" : "s"}`}
                  </button>
                )}
              </div>
            )}

            {/* 3. Price Breakdown */}
            <div className="pt-4 pb-8">
              <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-muted-foreground mb-5">
                Price Breakdown
              </h3>
              <div className="space-y-4 text-sm">
                <PriceRow
                  label={`${formatCurrency(roomDetails.price_per_night)} x ${nights} ${nights === 1 ? "night" : "nights"}${roomsRequired > 1 ? ` x ${roomsRequired} rooms` : ""}`}
                  value={formatCurrency(roomTotal)}
                  labelClassName="text-sm text-muted-foreground font-medium tabular-nums"
                />

                {addonsTotal > 0 && (
                  <PriceRow
                    label="Selected Add-ons"
                    value={formatCurrency(addonsTotal)}
                    isPlus
                    subtext={
                      selectedAddons.length > 0
                        ? `${selectedAddons.length} ${selectedAddons.length === 1 ? "item" : "items"}`
                        : undefined
                    }
                    labelClassName="text-sm text-muted-foreground font-medium"
                  />
                )}

                <PriceRow
                  label={`Taxes & Fees (${Math.round(TAX_RATE * 100)}%)`}
                  value={formatCurrency(taxes)}
                  labelClassName="text-sm text-muted-foreground font-medium"
                />

                <Separator className="bg-border/85 dark:bg-white/[0.08] my-6" />

                <div className="flex justify-between items-end">
                  <span className="text-foreground font-medium text-lg">
                    Grand Total
                  </span>
                  <div className="text-right">
                    <span className="text-3xl md:text-4xl font-serif text-foreground block leading-none mb-1.5 tabular-nums">
                      {formatCurrency(grandTotal)}
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      Includes all taxes
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* FOOTER */}
        <SheetFooter className="p-6 border-t border-border/85 dark:border-white/[0.08] bg-background/80 backdrop-blur-md z-10">
          <div className="w-full space-y-4">
            <Button
              variant="default"
              className="bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] h-12 px-6 rounded-lg transition-all duration-200 flex items-center justify-between shadow-sm w-full group/btn cursor-pointer"
              onClick={handleProceedToCheckout}
            >
              <span className="font-medium tracking-wide text-sm">
                Proceed to Checkout
              </span>
              <div className="flex items-center text-left gap-3 pl-4 border-l border-primary-foreground/20">
                <span className="text-base tabular-nums">
                  {formatCurrency(grandTotal)}
                </span>
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={18}
                  strokeWidth={1.75}
                  className="transition-transform duration-300 group-hover/btn:translate-x-0.5"
                />
              </div>
            </Button>
            <p className="text-center text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
              Free cancellation up to 48 hrs before check-in
            </p>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// --- Empty States for Errors ---
export function RoomNotAvailable({
  toggleDrawer,
}: {
  toggleDrawer: (open: boolean) => void;
}) {
  return (
    <SheetContent
      side="right"
      className="flex flex-col items-center justify-center text-center p-8 lg:p-12 border-l border-border/30 bg-background/95 backdrop-blur-xl"
    >
      <HugeiconsIcon
        icon={Home04Icon}
        size={48}
        strokeWidth={1}
        className="text-muted-foreground/50 mb-8"
      />
      <SheetTitle className="text-3xl font-serif text-foreground mb-4">
        Room Unavailable
      </SheetTitle>
      <p className="text-base text-muted-foreground max-w-xs leading-relaxed mb-10">
        The room you selected is no longer available for your dates. Please
        select an alternative from the collection.
      </p>
      <Button
        variant="outline"
        className="h-12 px-8 rounded-xl"
        onClick={() => {
          toggleDrawer(false);
          document
            .getElementById("room-collection-section")
            ?.scrollIntoView({ behavior: "smooth" });
        }}
      >
        View Available Rooms
      </Button>
    </SheetContent>
  );
}

export function GuestLimitExceedForRoom({
  roomDetails,
  adults,
  kids,
  toggleDrawer,
}: {
  roomDetails: RoomDetails;
  adults: number;
  kids: number;
  toggleDrawer: (open: boolean) => void;
}) {
  return (
    <SheetContent
      side="right"
      className="flex flex-col items-center justify-center text-center p-8 lg:p-12 border-l border-border/80 dark:border-border/30 bg-background/95 backdrop-blur-xl"
    >
      <HugeiconsIcon
        icon={UserGroupIcon}
        size={48}
        strokeWidth={1}
        className="text-muted-foreground/50 mb-8"
      />
      <SheetTitle className="text-3xl font-serif text-foreground mb-4">
        Guest Limit Exceeded
      </SheetTitle>
      <p className="text-base text-muted-foreground max-w-sm leading-relaxed mb-8">
        The {roomDetails.name} can host up to{" "}
        <strong className="text-foreground">
          {roomDetails.max_adults} adults
        </strong>{" "}
        and{" "}
        <strong className="text-foreground">{roomDetails.max_kids} kids</strong>{" "}
        per room.
        <br />
        <br />
        Your selection:{" "}
        <strong className="text-foreground">
          {adults} {adults === 1 ? "adult" : "adults"}
          {kids > 0 && ` and ${kids} ${kids === 1 ? "kid" : "kids"}`}
        </strong>
      </p>
      <Button
        variant="outline"
        className="h-12 px-8 rounded-xl"
        onClick={() => {
          toggleDrawer(false);
          document
            .getElementById("date-guest-selector")
            ?.scrollIntoView({ behavior: "smooth" });
        }}
      >
        Adjust Guest Count
      </Button>
    </SheetContent>
  );
}
