"use client";
import { ReservationProp } from "@/app/account/reservations/page";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { format, isToday, isTomorrow, isPast, isFuture } from "date-fns";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

function checkBookingStatus(check_in: string) {
  const myDate = new Date(check_in);

  if (isToday(myDate)) {
    return "Today";
  } else if (isTomorrow(myDate)) {
    return "Tomorrow";
  } else if (isPast(myDate)) {
    return "Past";
  } else if (isFuture(myDate)) {
    return "Upcoming";
  } else {
    return "Unconfirmed";
  }
}

export default function ReservationCard({
  reservation,
  onDelete,
}: {
  reservation: ReservationProp;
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

  const bookingStatus = checkBookingStatus(reservation.check_in);
  const isBookingPast = bookingStatus === "Past";
  const bookAgainUrl = Array.isArray(reservation?.properties)
    ? reservation?.properties[0]?.slug
    : reservation?.properties?.slug || "";

  return (
    <div
      key={reservation.id}
      className="relative bg-transparent border border-border/60 hover:border-foreground/30 rounded-2xl p-6 lg:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 transition-all duration-300"
    >
      <Link
        href={`/booking-success/${reservation.booking_code}`}
        className="absolute top-6 right-6 lg:top-8 lg:right-8 group text-[11px] text-muted-foreground hover:text-foreground transition-colors flex gap-1 items-center uppercase tracking-widest font-semibold"
      >
        <span>Details</span>
        <HugeiconsIcon
          icon={ArrowUpRight}
          size={14}
          color="currentColor"
          strokeWidth={1.5}
          className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition"
        />
      </Link>

      <div className="flex flex-col gap-2 w-full lg:w-auto flex-1">
        {/* Editorial status label */}
        <p className="text-[11px] text-primary/90 font-semibold tracking-[0.2em] uppercase mt-1 md:mt-0">
          {bookingStatus}
        </p>

        <div>
          <h4 className="text-xl lg:text-2xl font-serif mb-1.5 text-foreground">
            {Array.isArray(reservation?.properties)
              ? reservation?.properties[0]?.name
              : reservation?.properties?.name || "Unknown Retreat"}
          </h4>
          <p className="text-muted-foreground text-sm tracking-wide">
            {format(new Date(reservation.check_in), "MMM do, yyyy")} —{" "}
            {format(new Date(reservation.check_out), "MMM do, yyyy")}
          </p>
        </div>
      </div>

      {/* Standardized, Premium Action Buttons */}
      <div className="flex w-full sm:w-auto gap-3 self-end mt-4 lg:mt-0">
        {isBookingPast ? (
          <Button
            variant="secondary"
            className="w-full lg:w-auto h-9 px-6 rounded-lg text-sm font-medium transition-all hover:bg-secondary/80"
            asChild
          >
            <Link href={`/stays/${bookAgainUrl}`}>Book Again</Link>
          </Button>
        ) : (
          <>
            {/* Minimalist Destructive Button */}
            <Button
              variant="ghost"
              className="flex-1 lg:flex-none h-9 px-6 rounded-lg text-sm font-medium bg-destructive/10 lg:bg-transparent text-destructive lg:text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
              onClick={() => onDelete(reservation.id)}
            >
              Cancel
            </Button>

            {/* Primary Action Button (Matches the Profile page's "Save Changes") */}
            <Button
              variant="secondary"
              className="flex-1 lg:flex-none h-9 px-6 bg-foreground/20 dark:bg-secondary hover:brightness-90 rounded-lg text-sm font-medium transition-all"
              onClick={() => handleUpdate(reservation.booking_code)}
            >
              Update
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
