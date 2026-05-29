"use client";

// ================= IMPORTS =================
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
import { Checkbox } from "@/components/ui/checkbox"; // <-- Added Shadcn Checkbox

import { HugeiconsIcon, IconSvgElement } from "@hugeicons/react";
import {
  Calendar03Icon,
  UserGroupIcon,
  Home04Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { RoomDetails } from "../property-detail/rooms-list";
import useDrawerInfo from "./use-drawer-info";
import { useSearchParams } from "next/navigation";
import { distributeGuestsInRooms } from "@/app/checkout/page";
import { formatCurrency } from "@/app/booking-success/[reference]/page";
import clsx from "clsx";

// ================= TYPES =================
export type AddOnProps = {
  id: string;
  name: string;
  description: string;
  price: number;
  isDailyPricing: boolean;
  isActive: boolean;
  unit: number;
  slug: string;
};

// ================= MAIN COMPONENT =================
export default function BookingSheet({
  roomDetails,
  addOns = [],
}: {
  roomDetails: RoomDetails;
  addOns: AddOnProps[];
}) {
  const searchParams = useSearchParams();
  const adults = Number(searchParams.get("adults")) || 2;
  const kids = Number(searchParams.get("kids")) || 0;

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

  return (
    <Sheet open={isOpen} onOpenChange={toggleDrawer}>
      <SheetContent side="right" className="pt-2">
        {/* HEADER */}
        <SheetHeader>
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground mb-1">
            Confirm Details
          </span>
          <SheetTitle className="text-2xl md:text-3xl font-serif text-foreground">
            Your Stay
          </SheetTitle>
        </SheetHeader>

        {/* SCROLLABLE BODY */}
        <ScrollArea className="flex-1 h-96">
          <div className="space-y-10 p-6">
            {/* 1. Trip Summary Card */}
            <div className="bg-secondary/30 dark:bg-card/20 rounded-2xl p-4 border border-border dark:border-border/60 space-y-3.5">
              <SummaryRow
                icon={Calendar03Icon}
                label="Dates"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-medium text-sm">
                      {formattedCheckIn} - {formattedCheckOut}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                      {nights} {nights === 1 ? "Night" : "Nights"}
                    </span>
                  </span>
                }
              />
              <Separator className="bg-border/85 dark:bg-border/40" />
              <SummaryRow
                icon={UserGroupIcon}
                label="Guests"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-medium text-sm">
                      {`${adults} Adults` + (kids > 0 ? `, ${kids} Kids` : "")}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                      {roomsRequired} {roomsRequired > 1 ? "Rooms" : "Room"}
                    </span>
                  </span>
                }
              />
              <Separator className="bg-border/85 dark:bg-border/40" />
              <SummaryRow
                icon={Home04Icon}
                label="Retreat"
                value={
                  <span className="text-foreground font-serif text-base">
                    {roomDetails?.name}
                  </span>
                }
              />
            </div>

            {/* 2. Add-ons Selection */}
            {addOns.length > 0 && (
              <div className="mt-8">
                <h3 className="text-[11px] uppercase tracking-[0.15em] font-semibold text-muted-foreground mb-4">
                  Enhance Your Stay
                </h3>

                {/* Reduced gap since the cards themselves have padding now */}
                <div className="space-y-3">
                  {addOns.map((addon) => {
                    const isSelected = selectedAddons.includes(addon.slug);

                    return (
                      <label
                        key={addon.slug}
                        className={clsx(
                          // The interactive shell: p-4 keeps it tight, rounded-xl matches our Tier 1 rules
                          "cursor-pointer group flex items-start gap-4 p-4 rounded-xl border transition-all duration-300",
                          isSelected
                            ? "border-primary/50 bg-primary/10" // Clear, premium selected state
                            : "bg-transparent border-border/90 dark:border-border/40 hover:bg-black/2 dark:hover:bg-white/2", // Subtle resting/hover state
                        )}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleAddon(addon.slug)}
                          className="mt-0.5 transition-all"
                        />

                        <div className="flex-1 min-w-0">
                          {/* The unbreakable Grid layout remains intact */}
                          <div className="grid grid-cols-[1fr_auto] gap-x-4 mb-1.5">
                            {/* Added group-hover to subtly highlight the title when the user hovers the card */}
                            <h4 className="text-[15px] leading-snug font-serif text-foreground break-words transition-colors group-hover:text-primary">
                              {addon.name}
                            </h4>

                            <div className="text-right">
                              <span className="text-sm font-medium text-foreground">
                                ₹{addon.price.toLocaleString()}
                              </span>
                              {addon.isDailyPricing && (
                                <span className="text-[10.5px] text-muted-foreground uppercase tracking-[0.15em] ml-1.5">
                                  / night
                                </span>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-muted-foreground leading-relaxed pr-2 sm:pr-8">
                            {addon.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Price Breakdown */}
            <div className="pt-4 pb-8">
              <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-muted-foreground mb-5">
                Price Breakdown
              </h3>
              <div className="space-y-4 text-sm">
                <PriceRow
                  label={`${formatCurrency(roomDetails.price_per_night)} x ${nights} ${nights > 1 ? "nights" : "night"}`}
                  value={formatCurrency(roomTotal)}
                />

                {addonsTotal > 0 && (
                  <PriceRow
                    label="Selected Add-ons"
                    value={formatCurrency(addonsTotal)}
                    isPlus
                    subtext={
                      selectedAddons.length > 0
                        ? `${selectedAddons.length} items`
                        : undefined
                    }
                  />
                )}

                <PriceRow
                  label="Taxes & Fees (18%)"
                  value={formatCurrency(taxes)}
                />

                <Separator className="bg-border/85 dark:bg-border/60 my-6" />

                <div className="flex justify-between items-end">
                  <span className="text-foreground font-medium text-lg">
                    Grand Total
                  </span>
                  <div className="text-right">
                    <span className="text-3xl md:text-4xl font-serif text-foreground block leading-none mb-1.5">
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
        <SheetFooter className="p-6 border-t border-border/85 dark:border-border/60 bg-background/80 backdrop-blur-md z-10">
          <div className="w-full space-y-4">
            <Button
              variant="secondary"
              className="bg-foreground/90 text-background h-12 px-8 hover:bg-primary hover:text-primary-foreground rounded-lg transition-colors duration-100 flex items-center justify-between shadow-sm w-full group/btn"
              onClick={handleProceedToCheckout}
            >
              <span className="font-medium tracking-wide text-sm px-2">
                Proceed to Checkout
              </span>
              <div className="flex items-center text-left gap-3 pl-4 pr-2 border-l border-background/20">
                <span className="text-base">{formatCurrency(grandTotal)}</span>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={18}
                  strokeWidth={2}
                  className="transition-transform group-hover/btn:translate-x-1 duration-300"
                />
              </div>
            </Button>
            <p className="text-center text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
              Free cancellation until 48 hrs before
            </p>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// ================= PRESENTATIONAL COMPONENTS =================

const SummaryRow = ({
  icon,
  label,
  value,
}: {
  icon: IconSvgElement;
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex justify-between items-center">
    <div className="flex items-center gap-2.5 text-muted-foreground shrink-0">
      <HugeiconsIcon icon={icon} size={16} strokeWidth={1.5} />
      <span className="text-xs uppercase tracking-wider font-semibold">
        {label}
      </span>
    </div>
    <div className="text-right">{value}</div>
  </div>
);
const PriceRow = ({
  label,
  value,
  isPlus = false,
  subtext,
}: {
  label: string;
  value: string;
  isPlus?: boolean;
  subtext?: string;
}) => (
  // Removed the text-primary color when isPlus is true
  <div className="flex justify-between items-start text-foreground">
    <div className="flex flex-col">
      <span className="text-sm text-muted-foreground font-medium">{label}</span>
      {subtext && (
        <span className="text-[10px] uppercase tracking-widest mt-1 opacity-70 text-muted-foreground">
          {subtext}
        </span>
      )}
    </div>
    <span className="text-foreground font-medium text-sm">
      {isPlus ? "+ " : ""} {value}
    </span>
  </div>
);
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
      <h2 className="text-3xl font-serif text-foreground mb-4">
        Room Unavailable
      </h2>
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
      <h2 className="text-3xl font-serif text-foreground mb-4">
        Guest Limit Exceeded
      </h2>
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
          {adults} adults {kids > 0 && `and ${kids} kids`}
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
