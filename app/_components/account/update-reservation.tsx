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
  differenceInCalendarDays,
  format,
  startOfDay,
} from "date-fns";
import { useState, useTransition } from "react";
import { HugeiconsIcon, IconSvgElement } from "@hugeicons/react";
import {
  Calendar01Icon,
  Calendar03Icon,
  ChevronDown,
  Home04Icon,
  PartyPopper,
  UserGroupIcon,
  Alert01Icon, // MENTOR NOTE: Added this icon for the unavailable state
} from "@hugeicons/core-free-icons";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GuestSelector } from "../booking-strip/guest-selector";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { toast } from "sonner";

import { ReservationProp } from "@/app/account/reservations/page";
import { existingBookedRooms } from "@/app/_lib/data-service";
import { distributeGuestsInRooms } from "@/app/checkout/page";
import { AddOnProps } from "../booking-drawer/booking-drawer";
import { updateReservation } from "@/app/_lib/booking-actions";
import clsx from "clsx";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

// MENTOR NOTE: Explicit state types prevent "boolean traps"
type AvailabilityStatus = "idle" | "success" | "error";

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
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground  mb-1">
            Manage Retreat
          </span>
          <SheetTitle className="text-2xl md:text-3xl font-serif text-foreground">
            Modify Reservation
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
function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: IconSvgElement;
  label: string;
  value: React.ReactNode;
}) {
  return (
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
}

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

  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  const dayAfterTomorrow = addDays(today, 2);

  const from = reservation?.check_in
    ? new Date(reservation.check_in)
    : tomorrow;
  const to = reservation?.check_out
    ? new Date(reservation.check_out)
    : dayAfterTomorrow;

  const defaultGuest = {
    adults: reservation?.numAdults || 2,
    kids: reservation?.numKids || 0,
  };

  const [dateFrom, setDateFrom] = useState<Date | undefined>(from);
  const [dateTo, setDateTo] = useState<Date | undefined>(to);
  const [guestCount, setGuestCount] = useState(defaultGuest);
  const [isChecking, setIsChecking] = useState(false);

  // MENTOR NOTE: Replaced boolean with our explicit enum status
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityStatus>("idle");

  const [selectedAddons, setSelectedAddons] = useState<
    { id: string; isDailyPricing: boolean; price: number }[]
  >(reservation?.add_ons || []);

  const hasModifications = !(
    dateFrom?.getTime() === from.getTime() &&
    dateTo?.getTime() === to.getTime() &&
    guestCount.adults === defaultGuest.adults &&
    guestCount.kids === defaultGuest.kids
  );

  function updateGuestCount(type: "adults" | "kids", increment: boolean) {
    setGuestCount((prev) => ({
      ...prev,
      [type]: increment
        ? prev[type] + 1
        : Math.max(type === "adults" ? 1 : 0, prev[type] - 1),
    }));
    setAvailabilityStatus("idle"); // Reset to idle on change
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

  // MENTOR NOTE: Derived boolean for convenience in our UI calculations below
  const isConfirmedAvailable = availabilityStatus === "success";

  const roomCapacityAdults =
    reservation?.roomType && !Array.isArray(reservation?.roomType)
      ? reservation?.roomType?.maxAdults
      : 0;
  const roomCapacityKids =
    reservation?.roomType && !Array.isArray(reservation?.roomType)
      ? reservation?.roomType?.maxKids
      : 0;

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
      setAvailabilityStatus("idle"); // Clear any previous errors

      const roomId = !Array.isArray(reservation?.roomType)
        ? reservation?.roomType?.id
        : null;
      const remainingRooms = await existingBookedRooms(
        { dateFrom: dateFrom.toISOString(), dateTo: dateTo.toISOString() },
        roomId,
      );

      const isDateUnchanged =
        dateFrom.getTime() === from.getTime() &&
        dateTo.getTime() === to.getTime();

      const availableRoomsCount = isDateUnchanged
        ? Number(remainingRooms) + Number(reservation?.roomsCount || 0)
        : Number(remainingRooms);

      // MENTOR NOTE: Set state based on actual math result
      if (availableRoomsCount >= Number(roomsRequired)) {
        setAvailabilityStatus("success");
      } else {
        setAvailabilityStatus("error");
      }
    } catch (error) {
      console.error("Error checking availability: ", error);
      setAvailabilityStatus("error"); // Failsafe state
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

  const roomPricePerNight = !Array.isArray(reservation?.roomType)
    ? reservation?.roomType?.pricePerNight
    : null;

  const roomName = !Array.isArray(reservation?.roomType)
    ? reservation?.roomType?.name
    : null;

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

  const taxes = (roomTotal + addonsTotal) * 0.18;
  const grandTotal = roomTotal + addonsTotal + taxes;

  async function handleConfirmChanges() {
    if (isPending || !dateFrom || !dateTo || !roomsRequired) return;
    const payload = {
      id: reservation.id,
      check_in: dateFrom.toISOString(),
      check_out: dateTo.toISOString(),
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
      if (result.success) {
        toast.success("Reservation updated successfully!");
      } else {
        toast.error("Reservation update failed");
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
              <div className="flex flex-col gap-2 p-2 rounded-lg border border-muted-foreground/20 dark:border-border/60 bg-card/50">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <HugeiconsIcon icon={Calendar01Icon} size={14} /> Check-in
                </Label>
                <Popover open={openFrom} onOpenChange={setOpenFrom}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      className="py-1 px-2 h-auto font-medium justify-between hover:bg-stone-200/75 dark:hover:bg-muted text-left"
                    >
                      {dateFrom
                        ? format(dateFrom, "MMM dd, yyyy")
                        : "Select date"}
                      <HugeiconsIcon
                        icon={ChevronDown}
                        size={16}
                        className="text-muted-foreground"
                      />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateFrom}
                      disabled={{ before: today }}
                      onSelect={(date) => {
                        setDateFrom(date);
                        setOpenFrom(false);
                        setOpenTo(true);
                        setAvailabilityStatus("idle");
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex flex-col gap-2 p-2 rounded-lg border border-muted-foreground/20 dark:border-border/60 bg-card/50">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <HugeiconsIcon icon={Calendar01Icon} size={14} /> Check-out
                </Label>
                <Popover open={openTo} onOpenChange={setOpenTo}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      className="h-auto font-medium justify-between hover:bg-stone-200/75 dark:hover:bg-muted py-1 px-2 text-left"
                    >
                      {dateTo ? format(dateTo, "MMM dd, yyyy") : "Select date"}
                      <HugeiconsIcon
                        icon={ChevronDown}
                        size={16}
                        className="text-muted-foreground"
                      />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateTo}
                      disabled={
                        dateFrom ? { before: dateFrom } : { before: today }
                      }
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

            <Button
              variant="outline"
              className="w-full h-12 rounded-lg mt-6 font-medium"
              onClick={handleCheckAvailability}
              disabled={isChecking || !dateFrom || !dateTo || !hasModifications}
            >
              {isChecking ? "Checking Availability..." : "Check Availability"}
            </Button>

            {availabilityStatus === "success" && hasModifications && (
              <p className="text-primary text-sm font-medium mx-2 mt-4 flex items-center gap-1.5">
                Great news! Your new dates are available.
                <HugeiconsIcon
                  icon={PartyPopper}
                  size={16}
                  className="inline-block"
                />
              </p>
            )}

            {availabilityStatus === "error" && hasModifications && (
              <p className="text-destructive text-sm font-medium mx-2 mt-4 flex items-center gap-1.5">
                <HugeiconsIcon
                  icon={Alert01Icon}
                  size={16}
                  className="inline-block"
                />
                Sorry, these dates are unavailable for your group.
              </p>
            )}
          </div>

          <Separator className="bg-border/50" />

          {/* ADD-ONS SELECTION */}
          {addOnsData.length > 0 && (
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.15em] font-semibold text-muted-foreground mb-4">
                Enhance Your Stay
              </h3>

              <div className="space-y-3">
                {addOnsData.map((addOn) => {
                  const isSelected = selectedAddons.some(
                    (a) => a.id === addOn.id,
                  );

                  return (
                    <label
                      key={addOn.id}
                      className={clsx(
                        "cursor-pointer group flex items-start gap-4 p-4 rounded-xl border transition-all duration-300",
                        isSelected
                          ? "border-primary/50 bg-primary/10"
                          : "bg-transparent border-muted-foreground/20 dark:border-border/60 hover:border-border/80 hover:bg-white/[0.02]",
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
                          <h4 className="text-[15px] leading-snug font-serif text-foreground wrap-break-words transition-colors group-hover:text-primary">
                            {addOn.name}
                          </h4>

                          <div className="text-right">
                            <span className="text-sm font-medium text-foreground">
                              ₹{addOn.price.toLocaleString()}
                            </span>
                            {addOn.isDailyPricing && (
                              <span className="text-[10.5px] text-muted-foreground uppercase tracking-[0.15em] ml-1.5">
                                / night
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed pr-2 sm:pr-8">
                          {addOn.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* TRIP SUMMARY & PRICE BREAKDOWN */}
          <div>
            <div className="bg-secondary/30 dark:bg-card/20 rounded-2xl p-4 border border-muted-foreground/15 dark:border-border/60 space-y-3.5 mb-8">
              <SummaryRow
                icon={Calendar03Icon}
                label="Dates"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-medium text-sm">
                      {format(safeDateFrom, "MMM dd")} -{" "}
                      {format(safeDateTo, "MMM dd, yyyy")}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                      {nights} {nights > 1 ? "Nights" : "Night"}
                    </span>
                  </span>
                }
              />
              <Separator className="bg-muted-foreground/10 dark:bg-border/40" />
              <SummaryRow
                icon={UserGroupIcon}
                label="Guests"
                value={
                  <span className="flex flex-col text-right">
                    <span className="text-foreground font-medium text-sm">
                      {`${guestCount.adults} Adults`}
                      {guestCount.kids > 0 ? `, ${guestCount.kids} Kids` : ""}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                      {roomsRequired}{" "}
                      {roomsRequired && roomsRequired > 1 ? "Rooms" : "Room"}
                    </span>
                  </span>
                }
              />
              <Separator className="bg-muted-foreground/10 dark:bg-border/40" />
              <SummaryRow
                icon={Home04Icon}
                label="Retreat"
                value={
                  <span className="text-foreground font-serif text-base">
                    {roomName || "N/A"}
                  </span>
                }
              />
            </div>

            <div>
              <h3 className="text-[11px] uppercase tracking-[0.15em] font-semibold text-muted-foreground mb-4">
                Price Breakdown
              </h3>
              <div className="space-y-4 text-sm">
                <PriceRow
                  label={`${roomPricePerNight ? formatCurrency(roomPricePerNight) : "N/A"} x ${nights} ${nights > 1 ? "nights" : "night"}`}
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

                <Separator className="bg-muted-foreground/15 dark:bg-border/40 my-6" />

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
        </div>
      </ScrollArea>

      <SheetFooter className="mt-auto pt-6 border-t border-muted-foreground/20 dark:border-border/60">
        <Button
          type="submit"
          onClick={handleConfirmChanges}
          variant="secondary"
          // MENTOR NOTE: They cannot confirm unless they are unmodified, or successfully modified!
          disabled={
            isPending || (hasModifications && availabilityStatus !== "success")
          }
          className="bg-foreground/90 text-background h-12 px-8 hover:bg-primary hover:text-primary-foreground rounded-lg transition-colors duration-100"
        >
          {isPending ? "Updating..." : "Confirm Changes"}
        </Button>
      </SheetFooter>
    </>
  );
}
