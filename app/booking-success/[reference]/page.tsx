import { CopyReferenceButton } from "@/app/_components/booking-summary/copy-reference-button";
import {
  PriceRow,
  SummaryRow,
} from "@/app/_components/booking-summary/row-primitives";
import { TAX_RATE } from "@/app/_lib/constants";
import { bookingExist } from "@/app/_lib/data-service";
import { formatCurrency } from "@/app/_utils/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowRight02Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Download01Icon,
  Home04Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type BookingSuccessProps = {
  params: Promise<{
    reference: string;
  }>;
};

const SUPABASE_BASE_IMG_URL = process.env.NEXT_PUBLIC_SUPABASE_BASE_IMG_URL;

export default async function BookingSuccess({ params }: BookingSuccessProps) {
  const { reference } = await params;
  const bookingData = await bookingExist(reference);
  const propertyName = bookingData?.properties?.name;
  const roomName = bookingData?.roomType?.name;

  if (!bookingData) {
    notFound();
  }

  const checkInDate = bookingData.check_in
    ? new Date(bookingData.check_in)
    : new Date();
  const checkOutDate = bookingData.check_out
    ? new Date(bookingData.check_out)
    : new Date();

  const formattedCheckIn = format(checkInDate, "MMM d");
  const formattedCheckOut = format(checkOutDate, "MMM d, yyyy");

  const numNights = Math.max(1, Number(bookingData.numNights) || 1);
  const roomsCount = Math.max(1, Number(bookingData.roomsCount) || 1);
  const nightlyRate =
    Number(bookingData.roomType?.pricePerNight) ||
    Number(bookingData.basePriceAtBooking) / (numNights * roomsCount);
  const taxes =
    (Number(bookingData.basePriceAtBooking) +
      Number(bookingData.addOnsAtBooking)) *
    TAX_RATE;

  const adultsCount = Number(bookingData.numAdults) || 0;
  const kidsCount = Number(bookingData.numKids) || 0;
  const guestsLabel = `${adultsCount} ${adultsCount === 1 ? "Adult" : "Adults"}${
    kidsCount > 0 ? `, ${kidsCount} ${kidsCount === 1 ? "Kid" : "Kids"}` : ""
  }`;

  const roomLabel = `${formatCurrency(nightlyRate)} x ${numNights} ${
    numNights === 1 ? "night" : "nights"
  }${roomsCount > 1 ? ` x ${roomsCount} rooms` : ""}`;

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 sm:px-6 pt-24 pb-24 md:pb-28 bg-background selection:bg-primary/30">
      <div className="relative z-10 w-full max-w-lg animate-in fade-in slide-in-from-bottom-8 duration-1000">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground mb-3 tracking-[0.2em] font-semibold uppercase">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              size={14}
              strokeWidth={1.75}
              className="text-primary shrink-0"
            />
            <span>Reservation Confirmed</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-medium tracking-wide leading-[1.12] text-foreground mb-3">
            Your Sanctuary Awaits.
          </h1>
          <div className="inline-flex items-center justify-center gap-1 text-sm text-muted-foreground tracking-wide">
            <span>Booking reference</span>
            <span className="text-foreground font-semibold tabular-nums ml-1">
              #{reference}
            </span>
            <CopyReferenceButton reference={reference} />
          </div>
        </div>

        {/* Main Summary Card */}
        <div className="bg-white dark:bg-card/95 border border-border/70 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 md:p-8 shadow-xl dark:shadow-2xl dark:shadow-black/40">
          {/* Property Info */}
          <div className="flex items-center gap-5 mb-8">
            <div className="size-16 rounded-xl bg-muted border border-border/60 dark:border-white/[0.08] shrink-0 overflow-hidden relative shadow-sm">
              <Image
                src={`${SUPABASE_BASE_IMG_URL}${bookingData.properties.thumbnail}`}
                alt={propertyName || "Retreat"}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground font-semibold tracking-[0.18em] uppercase mb-1">
                Property
              </p>
              <h2 className="text-xl font-serif font-medium text-foreground leading-none mb-1.5">
                {propertyName}
              </h2>
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                Munnar, Kerala
              </p>
            </div>
          </div>

          {/* Booking Details */}
          <div className="space-y-4 mb-8">
            <SummaryRow
              icon={Calendar03Icon}
              label="Dates"
              value={
                <span className="flex flex-col text-right leading-tight">
                  <span className="text-sm font-medium text-foreground tabular-nums">
                    {formattedCheckIn} - {formattedCheckOut}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 tabular-nums">
                    {numNights} {numNights === 1 ? "Night" : "Nights"}
                  </span>
                </span>
              }
            />
            <SummaryRow
              icon={UserGroupIcon}
              label="Guests"
              value={
                <span className="flex flex-col text-right leading-tight">
                  <span className="text-sm font-medium text-foreground tabular-nums">
                    {guestsLabel}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 tabular-nums">
                    {roomsCount} {roomsCount === 1 ? "Room" : "Rooms"}
                  </span>
                </span>
              }
            />
            <SummaryRow
              icon={Home04Icon}
              label="Room"
              value={
                <span className="text-sm font-medium text-foreground">
                  {roomName}
                </span>
              }
            />
          </div>

          <Separator className="bg-border/70 dark:bg-white/[0.08] mb-6" />

          {/* Price Summary Section */}
          <div className="mb-8">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-4">
              Price Summary
            </h3>
            <div className="space-y-3.5 text-sm">
              <PriceRow
                label={roomLabel}
                value={formatCurrency(bookingData.basePriceAtBooking)}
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

              {bookingData.addOnsAtBooking > 0 && (
                <PriceRow
                  label="Selected Add-ons"
                  value={formatCurrency(bookingData.addOnsAtBooking)}
                  labelClassName="text-sm text-muted-foreground font-medium"
                />
              )}

              <PriceRow
                label={`Taxes & Fees (${Math.round(TAX_RATE * 100)}%)`}
                value={formatCurrency(taxes)}
                labelClassName="text-sm text-muted-foreground font-medium"
              />

              <Separator className="bg-border/70 dark:bg-white/[0.08] my-5" />

              <div className="flex justify-between items-center gap-4">
                <div>
                  <span className="block text-base font-medium text-foreground leading-tight">
                    Total Due at Check-in
                  </span>
                  <span className="block text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
                    Pay at retreat · Includes all taxes
                  </span>
                </div>
                <span className="text-3xl font-serif text-foreground leading-none tabular-nums">
                  {formatCurrency(bookingData.totalPriceAtBooking)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              className="flex-1 h-12 px-5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] transition-all shadow-sm group cursor-pointer"
              asChild
            >
              <Link href="/account/reservations">
                <span className="font-medium tracking-wide text-sm">
                  Manage Reservation
                </span>
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={17}
                  strokeWidth={1.75}
                  className="ml-2 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </Link>
            </Button>

            <Button
              variant="outline"
              className="flex-1 h-12 px-5 rounded-xl border border-foreground/25 bg-foreground/[0.02] hover:bg-foreground/[0.06] text-foreground dark:border-white/25 dark:bg-white/[0.03] dark:hover:bg-white/[0.08] transition-all"
              asChild
            >
              <Link href="#">
                <HugeiconsIcon
                  icon={Download01Icon}
                  size={17}
                  strokeWidth={1.5}
                  className="mr-2"
                />
                <span className="font-medium tracking-wide text-sm">
                  Download Receipt
                </span>
              </Link>
            </Button>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6 leading-relaxed">
          A copy of your itinerary has been sent to your email. Check-in begins
          at 2:00 PM.
        </p>
      </div>
    </div>
  );
}
