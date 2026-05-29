import { PriceRow, SummaryRow } from "@/app/_components/checkout/checkout";
import { bookingExist } from "@/app/_lib/data-service";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Calendar03Icon,
  Download,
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

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const SUPABASE_BASE_IMG_URL = process.env.NEXT_PUBLIC_SUPABASE_BASE_IMG_URL;

export default async function BookingSuccess({ params }: BookingSuccessProps) {
  const { reference } = await params;
  const bookingData = await bookingExist(reference);
  const propertyName = bookingData?.properties?.name;
  const roomName = bookingData?.roomType?.name;

  const checkInDate = bookingData?.check_in
    ? new Date(bookingData.check_in)
    : new Date();
  const checkOutDate = bookingData?.check_out
    ? new Date(bookingData.check_out)
    : new Date();

  const formattedCheckIn = format(checkInDate, "MMM dd");
  const formattedCheckOut = format(checkOutDate, "MMM dd, yyyy");

  if (!bookingData) {
    notFound();
  }

  const taxes =
    (bookingData.basePriceAtBooking + bookingData.addOnsAtBooking) * 0.18;

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 sm:px-6 pt-24 pb-32 bg-background selection:bg-primary/30">
      {/* Removed ambient glowing background to maintain the grounded, editorial feel */}

      <div className="relative z-10 w-full max-w-lg animate-in fade-in slide-in-from-bottom-8 duration-1000">
        {/* Header */}
        <div className="mb-10 text-center">
          <p className="text-[10px] text-muted-foreground mb-3 tracking-[0.2em] font-bold uppercase">
            Reservation Confirmed
          </p>
          <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-1 leading-tight">
            Your Sanctuary Awaits
          </h1>
          <p className="text-sm text-muted-foreground tracking-wide">
            Booking reference{" "}
            <span className="text-foreground font-semibold">#{reference}</span>
          </p>
        </div>

        {/* Main Summary Card - Matches Checkout exactly */}
        <div className="bg-secondary/20 dark:bg-card/20 border border-border/50 rounded-2xl p-4 sm:p-6 md:p-8 shadow-xl">
          {/* Property Info */}
          <div className="flex items-center gap-5 mb-8">
            <div className="size-16 rounded-xl bg-muted border border-border/50 shrink-0 overflow-hidden relative shadow-sm">
              <Image
                src={`${SUPABASE_BASE_IMG_URL}${bookingData.properties.thumbnail}`}
                alt={propertyName || "Retreat"}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mb-1">
                Property
              </p>
              <h2 className="text-xl font-serif text-foreground leading-none mb-1.5">
                {propertyName}
              </h2>
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                Munnar, Kerala
              </p>
            </div>
          </div>

          {/* Booking Details Box */}
          <div className="space-y-4 mb-8">
            <SummaryRow
              icon={Calendar03Icon}
              label="Dates"
              value={
                <span className="flex flex-col text-right leading-tight">
                  <span className="text-sm font-medium text-foreground">
                    {formattedCheckIn} - {formattedCheckOut}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                    {bookingData.numNights}{" "}
                    {bookingData.numNights > 1 ? "Nights" : "Night"}
                  </span>
                </span>
              }
            />
            <SummaryRow
              icon={UserGroupIcon}
              label="Guests"
              value={
                <span className="flex flex-col text-right leading-tight">
                  <span className="text-sm font-medium text-foreground">
                    {`${bookingData.numAdults} Adults` +
                      (bookingData?.numKids > 0
                        ? `, ${bookingData.numKids} Kids`
                        : "")}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                    {bookingData.roomsCount}{" "}
                    {bookingData.roomsCount > 1 ? "Rooms" : "Room"}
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

          <Separator className="bg-border/80 dark:bg-border/50 mb-6" />
          {/* Price Breakdown Section */}
          <div className="mb-10">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-muted-foreground mb-5">
              Payment Summary
            </h3>
            <div className="space-y-4 text-sm">
              <PriceRow
                label={`${formatCurrency(bookingData.basePriceAtBooking)} x ${bookingData.numNights} ${bookingData.numNights > 1 ? "nights" : "night"}`}
                value={formatCurrency(bookingData.basePriceAtBooking)}
              />

              {bookingData.addOnsAtBooking > 0 && (
                <PriceRow
                  label="Selected Add-ons"
                  value={formatCurrency(bookingData.addOnsAtBooking)}
                  isPlus
                />
              )}

              <PriceRow
                label="Taxes & Fees (18%)"
                value={formatCurrency(taxes)}
              />

              <Separator className="bg-border/80 dark:bg-border/50 my-6" />

              <div className="flex justify-between items-end">
                <span className="text-base font-medium text-foreground mb-1">
                  Amount Paid
                </span>
                <div className="text-right">
                  <span className="text-3xl font-serif text-foreground leading-none block mb-1.5">
                    {formatCurrency(bookingData.totalPriceAtBooking)}
                  </span>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                    Includes all taxes
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              className="flex-1 h-12 p-2 rounded-lg shadow-lg transition-all bg-foreground text-background hover:bg-primary hover:text-primary-foreground"
              asChild
            >
              <Link href="/account/reservations">
                <span className="font-medium tracking-wide text-sm">
                  Manage Reservation
                </span>
              </Link>
            </Button>

            <Button
              className="flex-1 h-12 p-2 rounded-lg transition-all"
              variant="secondary"
              asChild
            >
              <Link href="#">
                <HugeiconsIcon
                  icon={Download}
                  size={18}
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
      </div>
    </div>
  );
}
