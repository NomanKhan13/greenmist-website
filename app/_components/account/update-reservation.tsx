"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  addDays,
  addYears,
  differenceInCalendarDays,
  endOfMonth,
  format,
  parseISO,
  startOfDay,
  startOfMonth,
} from "date-fns";
import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert01Icon,
  ArrowRight02Icon,
  Calendar01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  ChevronDown,
  Home04Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GuestSelector } from "../booking-strip/guest-selector";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  PriceRow,
  SummaryRow,
} from "@/app/_components/booking-summary/row-primitives";
import { TAX_RATE } from "@/app/_lib/constants";
import { AddOnProps, ReservationProp } from "@/app/_lib/types";
import { distributeGuestsInRooms } from "@/app/_utils/booking";
import { formatCurrency } from "@/app/_utils/format";
import {
  checkRemainingRoomsAction,
  updateReservation,
} from "@/app/_lib/booking-actions";
import clsx from "clsx";

type AvailabilityStatus = "idle" | "success" | "error";

const VISIBLE_ADDON_COUNT = 3;

export function UpdateReservation({
  reservations,
  addOnsData,
}: {
  reservations: ReservationProp[] | null;
  addOnsData: AddOnProps[];
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const bookingCode = searchParams.get("update") || null;
  const isOpen = !!bookingCode;

  const reservationToUpdate =
    reservations?.find((res) => res.booking_code === bookingCode) || null;

  function handleClose() {
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.delete("update");
    router.replace(`${pathname}?${newParams.toString()}`);
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent side="right" className="pt-2">
        <SheetHeader>
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground mb-1">
            Manage Retreat
          </span>
          <SheetTitle className="text-2xl md:text-3xl font-serif font-medium tracking-wide text-foreground">
            Modify Reservation.
          </SheetTitle>
          <SheetDescription className="text-muted-foreground">
            Adjust your dates, guest count, or add experiences to your retreat.
          </SheetDescription>
        </SheetHeader>
        {!reservationToUpdate ? (
          <div className="py-10">
            <p className="text-center text-muted-foreground">
              Reservation not found. Please try again.
            </p>
          </div>
        ) : (
          <ReservationEditor
            key={reservationToUpdate.booking_code}
            reservation={reservationToUpdate}
            addOnsData={addOnsData}
            onCancel={handleClose}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function ReservationEditor({
  reservation,
  addOnsData,
  onCancel,
}: {
  reservation: ReservationProp;
  addOnsData: AddOnProps[];
  onCancel: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [openFrom, setOpenFrom] = useState(false);
  const [openTo, setOpenTo] = useState(false);
  const [showAllAddons, setShowAllAddons] = useState(false);

  const today = startOfDay(new Date());
  const startMonth = startOfMonth(today);
  const endMonth = endOfMonth(addYears(today, 2));
  const tomorrow = addDays(today, 1);
  const dayAfterTomorrow = addDays(today, 2);

  const from = reservation?.check_in
    ? startOfDay(parseISO(reservation.check_in.slice(0, 10)))
    : tomorrow;
  const to = reservation?.check_out
    ? startOfDay(parseISO(reservation.check_out.slice(0, 10)))
    : dayAfterTomorrow;

  const isSameDaySelection = (a?: Date, b?: Date) =>
    !!a && !!b && format(a, "yyyy-MM-dd") === format(b, "yyyy-MM-dd");

  const defaultGuest = {
    adults: reservation?.numAdults || 2,
    kids: reservation?.numKids || 0,
  };

  const initialAddons = reservation?.add_ons || [];

  const [dateFrom, setDateFrom] = useState<Date | undefined>(from);
  const [dateTo, setDateTo] = useState<Date | undefined>(to);
  const [guestCount, setGuestCount] = useState(defaultGuest);
  const [isChecking, setIsChecking] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityStatus>("idle");
  const [selectedAddons, setSelectedAddons] =
    useState<{ id: string; isDailyPricing: boolean; price: number }[]>(
      initialAddons,
    );

  const minCheckOut = dateFrom
    ? addDays(startOfDay(dateFrom), 1)
    : addDays(today, 1);

  const hasModifications = !(
    isSameDaySelection(dateFrom, from) &&
    isSameDaySelection(dateTo, to) &&
    guestCount.adults === defaultGuest.adults &&
    guestCount.kids === defaultGuest.kids
  );

  const initialAddonIds = initialAddons
    .map((a) => a.id)
    .sort()
    .join(",");
  const currentAddonIds = selectedAddons
    .map((a) => a.id)
    .sort()
    .join(",");
  const hasAddonChanges = initialAddonIds !== currentAddonIds;
  const hasAnyChanges = hasModifications || hasAddonChanges;

  function updateGuestCount(type: "adults" | "kids", increment: boolean) {
    setGuestCount((prev) => ({
      ...prev,
      [type]: increment
        ? prev[type] + 1
        : Math.max(type === "adults" ? 1 : 0, prev[type] - 1),
    }));
    setAvailabilityStatus("idle");
  }

  function handleAddonToggle(checked: boolean | string, addOn: AddOnProps) {
    if (checked) {
      setSelectedAddons((prev) => [
        ...prev,
        {
          id: addOn.id,
          isDailyPricing: addOn.isDailyPricing,
          price: addOn.price,
        },
      ]);
    } else {
      setSelectedAddons((prev) =>
        prev.filter((addon) => addon.id !== addOn.id),
      );
    }
  }

  const isConfirmedAvailable = availabilityStatus === "success";

  const roomObj = !Array.isArray(reservation?.roomType)
    ? reservation?.roomType
    : reservation?.roomType?.[0];
  const propertyObj = !Array.isArray(reservation?.properties)
    ? reservation?.properties
    : reservation?.properties?.[0];

  const roomCapacityAdults = roomObj?.maxAdults || 0;
  const roomCapacityKids = roomObj?.maxKids || 0;

  const roomsRequired = isConfirmedAvailable
    ? distributeGuestsInRooms(
        guestCount.adults,
        guestCount.kids,
        roomCapacityAdults,
        roomCapacityKids,
      )
    : reservation?.roomsCount;

  async function handleCheckAvailability() {
    if (!dateFrom || !dateTo || !hasModifications) return;

    try {
      setIsChecking(true);
      setAvailabilityStatus("idle");

      const roomId = roomObj?.id || null;
      const res = await checkRemainingRoomsAction(
        {
          dateFrom: format(dateFrom, "yyyy-MM-dd"),
          dateTo: format(dateTo, "yyyy-MM-dd"),
        },
        roomId,
      );

      if (!res.ok) {
        toast.error(
          res.error || "Could not verify availability. Please try again.",
        );
        setAvailabilityStatus("idle");
        return;
      }

      const remainingRooms = res.data;
      const isDateUnchanged =
        isSameDaySelection(dateFrom, from) && isSameDaySelection(dateTo, to);

      const availableRoomsCount = isDateUnchanged
        ? Number(remainingRooms) + Number(reservation?.roomsCount || 0)
        : Number(remainingRooms);

      const neededRooms =
        distributeGuestsInRooms(
          guestCount.adults,
          guestCount.kids,
          roomCapacityAdults,
          roomCapacityKids,
        ) || 0;

      if (neededRooms > 0 && availableRoomsCount >= neededRooms) {
        setAvailabilityStatus("success");
      } else {
        setAvailabilityStatus("error");
      }
    } catch (error) {
      console.error("Error checking availability: ", error);
      toast.error("Could not verify availability. Please try again.");
      setAvailabilityStatus("idle");
    } finally {
      setIsChecking(false);
    }
  }

  const safeDateFrom = dateFrom || from;
  const safeDateTo = dateTo || to;
  const nights = Math.max(
    1,
    differenceInCalendarDays(safeDateTo, safeDateFrom),
  );

  const roomPricePerNight = roomObj?.pricePerNight || null;
  const roomName = roomObj?.name || null;
  const propertyName = propertyObj?.name || null;
  const activeRoomsCount = Math.max(1, Number(roomsRequired) || 1);

  const roomTotal =
    roomPricePerNight && roomsRequired
      ? roomPricePerNight * nights * roomsRequired
      : 0;

  const addonsTotal = roomsRequired
    ? selectedAddons.reduce(
        (total, addOn) =>
          total + (addOn.isDailyPricing ? addOn.price * nights : addOn.price),
        0,
      ) * roomsRequired
    : 0;

  const taxes = (roomTotal + addonsTotal) * TAX_RATE;
  const grandTotal = roomTotal + addonsTotal + taxes;

  const originalTotal = Number(reservation.totalPriceAtBooking) || 0;
  const priceDelta =
    originalTotal > 0 ? Math.round(grandTotal - originalTotal) : 0;

  const guestsLabel = `${guestCount.adults} ${
    guestCount.adults === 1 ? "Adult" : "Adults"
  }${
    guestCount.kids > 0
      ? `, ${guestCount.kids} ${guestCount.kids === 1 ? "Kid" : "Kids"}`
      : ""
  }`;

  const roomRateLabel = `${
    roomPricePerNight ? formatCurrency(roomPricePerNight) : "N/A"
  } × ${nights} ${nights === 1 ? "night" : "nights"}${
    activeRoomsCount > 1 ? ` × ${activeRoomsCount} rooms` : ""
  }`;

  const addonsSubtext =
    selectedAddons.length > 0
      ? `${selectedAddons.length} ${
          selectedAddons.length === 1 ? "item" : "items"
        }${activeRoomsCount > 1 ? ` · × ${activeRoomsCount} rooms` : ""}`
      : undefined;

  const visibleAddons = showAllAddons
    ? addOnsData
    : addOnsData.slice(0, VISIBLE_ADDON_COUNT);
  const hiddenAddonCount = Math.max(0, addOnsData.length - VISIBLE_ADDON_COUNT);

  const canConfirm =
    !isPending &&
    hasAnyChanges &&
    (!hasModifications || availabilityStatus === "success");

  async function handleConfirmChanges() {
    if (!canConfirm || !dateFrom || !dateTo || !roomsRequired) return;
    const payload = {
      id: reservation.id,
      check_in: format(dateFrom, "yyyy-MM-dd"),
      check_out: format(dateTo, "yyyy-MM-dd"),
      numNights: nights,
      numAdults: guestCount.adults,
      numKids: guestCount.kids,
      roomsCount: roomsRequired,
      basePriceAtBooking: roomTotal,
      addOnsAtBooking: addonsTotal,
      totalPriceAtBooking: grandTotal,
      updatedAt: today,
      add_ons: selectedAddons,
    };

    startTransition(async () => {
      const result = await updateReservation(payload);
      if (result.ok) {
        toast.success("Reservation updated successfully!");
      } else {
        toast.error(result.error || "Reservation update failed");
      }
      onCancel();
    });
  }

  return (
    <>
      <ScrollArea className="flex-1 h-96">
        <div className="space-y-8 p-6">
          {/* DATES & GUESTS SELECTION */}
          <div>
            <div className="grid sm:grid-cols-2 gap-4 pb-4">
              <div className="flex flex-col gap-2 p-2.5 rounded-xl border border-border dark:border-white/15 bg-background/60">
                <Label
                  htmlFor="modify-check-in"
                  className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-2 font-semibold"
                >
                  <HugeiconsIcon icon={Calendar01Icon} size={14} /> Check-in
                </Label>
                <Popover open={openFrom} onOpenChange={setOpenFrom}>
                  <PopoverTrigger asChild>
                    <Button
                      id="modify-check-in"
                      variant="ghost"
                      className="py-1 px-2 h-auto font-medium justify-between hover:bg-muted text-left tabular-nums"
                    >
                      {dateFrom
                        ? format(dateFrom, "MMM d, yyyy")
                        : "Select date"}
                      <HugeiconsIcon
                        icon={ChevronDown}
                        size={16}
                        className="text-muted-foreground"
                      />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto p-0 rounded-2xl border border-border/70 dark:border-white/10 shadow-2xl"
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
                        setAvailabilityStatus("idle");
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex flex-col gap-2 p-2.5 rounded-xl border border-border dark:border-white/15 bg-background/60">
                <Label
                  htmlFor="modify-check-out"
                  className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-2 font-semibold"
                >
                  <HugeiconsIcon icon={Calendar01Icon} size={14} /> Check-out
                </Label>
                <Popover open={openTo} onOpenChange={setOpenTo}>
                  <PopoverTrigger asChild>
                    <Button
                      id="modify-check-out"
                      variant="ghost"
                      className="h-auto font-medium justify-between hover:bg-muted py-1 px-2 text-left tabular-nums"
                    >
                      {dateTo ? format(dateTo, "MMM d, yyyy") : "Select date"}
                      <HugeiconsIcon
                        icon={ChevronDown}
                        size={16}
                        className="text-muted-foreground"
                      />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto p-0 rounded-2xl border border-border/70 dark:border-white/10 shadow-2xl"
                    align="start"
                  >
                    <Calendar
                      mode="single"
                      selected={dateTo}
                      defaultMonth={dateTo ?? minCheckOut}
                      startMonth={startOfMonth(minCheckOut)}
                      endMonth={endMonth}
                      disabled={{ before: minCheckOut }}
                      captionLayout="dropdown"
                      onSelect={(date) => {
                        setDateTo(date);
                        setOpenTo(false);
                        setAvailabilityStatus("idle");
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <GuestSelector
              guestCount={guestCount}
              updateGuestCount={updateGuestCount}
            />

            {hasModifications && (
              <div className="mt-5 space-y-3">
                <Button
                  variant="outline"
                  className="w-full h-11 rounded-xl border border-foreground/25 bg-foreground/[0.02] hover:bg-foreground/[0.06] dark:border-white/25 dark:bg-white/[0.03] dark:hover:bg-white/[0.08] font-medium cursor-pointer"
                  onClick={handleCheckAvailability}
                  disabled={isChecking || !dateFrom || !dateTo}
                >
                  {isChecking
                    ? "Checking Availability..."
                    : "Check Availability"}
                </Button>

                {availabilityStatus === "success" && (
                  <p className="text-primary text-xs font-medium flex items-center gap-1.5 px-1">
                    <HugeiconsIcon
                      icon={CheckmarkCircle02Icon}
                      size={15}
                      strokeWidth={1.75}
                      className="shrink-0"
                    />
                    New dates and guests are available.
                  </p>
                )}

                {availabilityStatus === "error" && (
                  <p className="text-destructive text-xs font-medium flex items-center gap-1.5 px-1">
                    <HugeiconsIcon
                      icon={Alert01Icon}
                      size={15}
                      strokeWidth={1.75}
                      className="shrink-0"
                    />
                    Sorry, these dates are unavailable for your group.
                  </p>
                )}
              </div>
            )}
          </div>

          <Separator className="bg-border/60 dark:bg-white/[0.06]" />

          {/* ADD-ONS SELECTION */}
          {addOnsData.length > 0 && (
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.15em] font-semibold text-muted-foreground mb-4">
                Enhance Your Stay
                {selectedAddons.length > 0 && (
                  <span className="text-foreground/75 dark:text-white/75 tabular-nums">
                    {" "}
                    · {selectedAddons.length} selected
                  </span>
                )}
              </h3>

              <div className="space-y-3">
                {visibleAddons.map((addOn) => {
                  const isSelected = selectedAddons.some(
                    (a) => a.id === addOn.id,
                  );

                  return (
                    <label
                      key={addOn.id}
                      className={clsx(
                        "cursor-pointer group flex items-start gap-4 p-4 rounded-xl border transition-all duration-300",
                        isSelected
                          ? "border-primary/50 bg-primary/[0.06]"
                          : "bg-transparent border-border/80 dark:border-white/10 hover:bg-foreground/[0.02] dark:hover:bg-white/[0.025]",
                      )}
                    >
                      <Checkbox
                        id={`toggle-addon-${addOn.id}`}
                        checked={isSelected}
                        onCheckedChange={(checked) =>
                          handleAddonToggle(checked, addOn)
                        }
                        className="mt-0.5 transition-all"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="grid grid-cols-[1fr_auto] gap-x-4 mb-1.5">
                          <h4 className="text-[15px] leading-snug font-serif text-foreground break-words">
                            {addOn.name}
                          </h4>

                          <div className="text-right whitespace-nowrap">
                            <span className="text-sm font-medium text-foreground tabular-nums">
                              {formatCurrency(addOn.price)}
                            </span>
                            <span className="text-[10.5px] text-muted-foreground uppercase tracking-[0.12em] ml-1.5">
                              {addOn.isDailyPricing ? "/ night" : "/ stay"}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed pr-2 sm:pr-6">
                          {addOn.description}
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
                    : `Show ${hiddenAddonCount} more add-on${
                        hiddenAddonCount === 1 ? "" : "s"
                      }`}
                </button>
              )}
            </div>
          )}

          {/* TRIP SUMMARY & PRICE BREAKDOWN */}
          <div>
            <div className="bg-secondary/30 dark:bg-card/20 rounded-2xl p-4 border border-border/70 dark:border-white/[0.08] space-y-3.5 mb-8">
              <SummaryRow
                icon={Calendar03Icon}
                label="Dates"
                labelClassName="text-xs"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-medium text-sm tabular-nums">
                      {format(safeDateFrom, "MMM d")} –{" "}
                      {format(safeDateTo, "MMM d, yyyy")}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 tabular-nums">
                      {nights} {nights === 1 ? "Night" : "Nights"}
                    </span>
                  </span>
                }
              />
              <Separator className="bg-border/60 dark:bg-white/[0.08]" />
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
                      {activeRoomsCount}{" "}
                      {activeRoomsCount === 1 ? "Room" : "Rooms"}
                    </span>
                  </span>
                }
              />
              <Separator className="bg-border/60 dark:bg-white/[0.08]" />
              <SummaryRow
                icon={Home04Icon}
                label="Room"
                labelClassName="text-xs"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-serif text-base leading-snug">
                      {roomName || "N/A"}
                    </span>
                    {propertyName && (
                      <span className="text-xs text-muted-foreground mt-0.5">
                        {propertyName}
                      </span>
                    )}
                  </span>
                }
              />
            </div>

            <div>
              <h3 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-4">
                Price Breakdown
              </h3>
              <div className="space-y-3.5 text-sm">
                <PriceRow
                  label={roomRateLabel}
                  value={formatCurrency(roomTotal)}
                  labelClassName="text-sm text-muted-foreground font-medium tabular-nums"
                />

                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">
                    Complimentary Breakfast
                  </span>
                  <span className="text-foreground/75 text-xs font-medium uppercase tracking-wider">
                    Included
                  </span>
                </div>

                {addonsTotal > 0 && (
                  <PriceRow
                    label="Selected Add-ons"
                    value={formatCurrency(addonsTotal)}
                    subtext={addonsSubtext}
                    labelClassName="text-sm text-muted-foreground font-medium"
                  />
                )}

                <PriceRow
                  label={`Taxes & Fees (${Math.round(TAX_RATE * 100)}%)`}
                  value={formatCurrency(taxes)}
                  labelClassName="text-sm text-muted-foreground font-medium"
                />

                <Separator className="bg-border/60 dark:bg-white/[0.08] my-5" />

                <div className="flex justify-between items-center gap-4">
                  <div>
                    <span className="block text-foreground font-medium text-lg leading-tight">
                      Grand Total
                    </span>
                    <span className="block text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
                      Includes all taxes
                    </span>
                  </div>
                  <span className="text-3xl font-serif text-foreground leading-none tabular-nums">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      <SheetFooter className="mt-auto pt-5 pb-6 px-6 border-t border-border/70 dark:border-white/[0.08] bg-background/80 backdrop-blur-md">
        <div className="w-full space-y-3">
          {hasAnyChanges && priceDelta !== 0 && (
            <p className="text-center text-xs text-muted-foreground tabular-nums">
              Updated total:{" "}
              <span className="text-foreground font-medium">
                {priceDelta > 0 ? "+" : "−"}
                {formatCurrency(Math.abs(priceDelta))}
              </span>
            </p>
          )}
          <Button
            type="submit"
            onClick={handleConfirmChanges}
            disabled={!canConfirm}
            className="w-full h-12 px-6 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] transition-all font-medium flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{isPending ? "Updating..." : "Confirm Changes"}</span>
            {!isPending && (
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                size={18}
                strokeWidth={1.75}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            )}
          </Button>
        </div>
      </SheetFooter>
    </>
  );
}
