"use client";
import { ReservationProp } from "@/app/_lib/types";
import { formatCurrency } from "@/app/_utils/format";
import { Button } from "@/components/ui/button";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  differenceInCalendarDays,
  format,
  parseISO,
} from "date-fns";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import clsx from "clsx";

function checkBookingStatus(check_in: string, todayIso: string) {
  const checkInIso = check_in.slice(0, 10);
  const diffDays = differenceInCalendarDays(
    parseISO(checkInIso),
    parseISO(todayIso),
  );

  if (diffDays === 0) {
    return "Today";
  } else if (diffDays === 1) {
    return "Tomorrow";
  } else if (diffDays < 0) {
    return "Past";
  } else {
    return "Upcoming";
  }
}

function formatDateRange(checkIn: Date, checkOut: Date) {
  if (checkIn.getFullYear() === checkOut.getFullYear()) {
    return `${format(checkIn, "MMM d")} – ${format(checkOut, "MMM d, yyyy")}`;
  }
  return `${format(checkIn, "MMM d, yyyy")} – ${format(checkOut, "MMM d, yyyy")}`;
}

export default function ReservationCard({
  reservation,
  todayIso,
  onDelete,
}: {
  reservation: ReservationProp;
  todayIso: string;
  onDelete: (id: string) => void;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  function handleUpdate(booking_code: string) {
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.set("update", booking_code);
    const newUrl = `${pathname}?${newParams.toString()}`;
    window.history.pushState(null, "", newUrl);
  }

  const checkInDate = parseISO(reservation.check_in.slice(0, 10));
  const checkOutDate = parseISO(reservation.check_out.slice(0, 10));
  const bookingStatus = checkBookingStatus(reservation.check_in, todayIso);
  const isBookingPast = bookingStatus === "Past";
  const nights = Math.max(1, differenceInCalendarDays(checkOutDate, checkInDate));

  const propertyObj = Array.isArray(reservation.properties)
    ? reservation.properties[0]
    : reservation.properties;
  const roomObj = Array.isArray(reservation.roomType)
    ? reservation.roomType[0]
    : reservation.roomType;

  const propertyName = propertyObj?.name || "Unknown Retreat";
  const bookAgainSlug = propertyObj?.slug || "";
  const roomName = roomObj?.name;

  const adultsCount = Number(reservation.numAdults) || 0;
  const kidsCount = Number(reservation.numKids) || 0;
  const guestsLabel = `${adultsCount} ${adultsCount === 1 ? "Adult" : "Adults"}${
    kidsCount > 0 ? `, ${kidsCount} ${kidsCount === 1 ? "Kid" : "Kids"}` : ""
  }`;

  const metadata = [
    ...(roomName ? [roomName] : []),
    `${nights} ${nights === 1 ? "Night" : "Nights"}`,
    guestsLabel,
    `#${reservation.booking_code}`,
  ];

  const totalPrice =
    reservation.totalPriceAtBooking !== undefined &&
    reservation.totalPriceAtBooking !== null
      ? Number(reservation.totalPriceAtBooking)
      : null;

  return (
    <div
      className={clsx(
        "relative rounded-2xl p-6 lg:p-7 flex flex-col gap-5 border transition-all duration-300",
        isBookingPast
          ? "bg-white/70 dark:bg-card/30 border-border/70 dark:border-white/[0.08] hover:border-border dark:hover:border-white/15"
          : "bg-white dark:bg-card/60 border-primary/25 hover:border-primary/45 shadow-sm dark:shadow-lg dark:shadow-black/30",
      )}
    >
      {/* Top Row: Status & Details Link */}
      <div className="flex items-center justify-between gap-4">
        <div
          className={clsx(
            "inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase",
            isBookingPast ? "text-muted-foreground" : "text-primary",
          )}
        >
          {!isBookingPast && (
            <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
          )}
          <span>{bookingStatus}</span>
        </div>

        <Link
          href={`/booking-success/${reservation.booking_code}`}
          aria-label={`View details for reservation ${reservation.booking_code} at ${propertyName}`}
          className="group inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors uppercase tracking-[0.16em] font-semibold whitespace-nowrap"
        >
          <span>Details</span>
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={14}
            color="currentColor"
            strokeWidth={1.6}
            className="transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {/* Main Row: Property/Dates/Meta & Price */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h4 className="text-xl lg:text-2xl font-serif font-medium text-foreground leading-snug">
            {propertyName}
          </h4>
          <p className="text-foreground/85 text-sm tabular-nums">
            {formatDateRange(checkInDate, checkOutDate)}
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed tabular-nums">
            {metadata.join(" · ")}
          </p>
        </div>

        {totalPrice !== null && totalPrice > 0 && (
          <div className="sm:text-right shrink-0">
            <span className="block text-[10px] uppercase tracking-widest text-muted-foreground mb-0.5">
              Total
            </span>
            <span className="font-serif text-2xl text-foreground tabular-nums leading-none">
              {formatCurrency(totalPrice)}
            </span>
          </div>
        )}
      </div>

      {/* Actions Row */}
      <div className="flex items-center justify-end gap-3 pt-1">
        {isBookingPast ? (
          <Button
            variant="outline"
            className="w-full sm:w-auto h-10 px-6 rounded-xl text-sm font-medium border border-foreground/20 bg-transparent hover:bg-foreground/[0.05] dark:border-white/20 dark:bg-transparent dark:hover:bg-white/[0.06] transition-all"
            asChild
          >
            <Link
              href={`/stays/${bookAgainSlug}`}
              aria-label={`Book ${propertyName} again`}
            >
              Book Again
            </Link>
          </Button>
        ) : (
          <>
            <Button
              variant="ghost"
              aria-label={`Cancel reservation ${reservation.booking_code} at ${propertyName}`}
              className="flex-1 sm:flex-none h-10 px-5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all cursor-pointer"
              onClick={() => onDelete(reservation.id)}
            >
              Cancel
            </Button>

            <Button
              variant="outline"
              aria-label={`Modify reservation ${reservation.booking_code} at ${propertyName}`}
              className="flex-1 sm:flex-none h-10 px-6 rounded-xl text-sm font-medium border border-foreground/25 bg-foreground/[0.02] text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary dark:border-white/25 dark:bg-white/[0.03] dark:hover:bg-primary dark:hover:text-primary-foreground dark:hover:border-primary transition-all cursor-pointer"
              onClick={() => handleUpdate(reservation.booking_code)}
            >
              Modify Stay
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
