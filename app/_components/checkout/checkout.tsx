"use client";

// ================= IMPORTS =================
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft02Icon,
  Calendar03Icon,
  CalendarCheck2,
  Home04Icon,
  Lightning,
  LockPasswordIcon,
  Shield01Icon,
  UserGroupIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, IconSvgElement } from "@hugeicons/react";
import { differenceInDays, format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React, { useReducer } from "react";
import { createBookingAction } from "../../_lib/booking-actions";
import { RoomDetails } from "../property-detail/rooms-list";
import { BookingDataProps } from "@/app/checkout/page";
import { formatCurrency } from "@/app/booking-success/[reference]/page";
import clsx from "clsx";

// ================= CONSTANTS =================
const TAXES_RATE = 0.18;
const SUPABASE_IMG_BASE_URL = process.env.NEXT_PUBLIC_SUPABASE_BASE_IMG_URL;

// ================= TYPES =================
type UserDetailsProps = {
  firstName: string;
  lastName: string;
  email: string;
  observations: string;
};

type UserActionProps =
  | { type: "change-firstName"; data: string }
  | { type: "change-lastName"; data: string }
  | { type: "change-email"; data: string }
  | { type: "change-observations"; data: string };

export type ReservationData = {
  numNights: number;
  observations: string;
  numAdults: number;
  roomsCount: number;
  basePriceAtBooking: number;
  addOnsAtBooking: number;
  totalPriceAtBooking: number;
  room_type_id: string;
  check_in: Date;
  check_out: Date;
  property_id: string;
  booking_code: string;
  status: string;
  isPaid: boolean;
  guestId: string | null;
  email: string;
  fullName: string;
};

// ================= REDUCER =================
const initialState: UserDetailsProps = {
  firstName: "John",
  lastName: "Doe",
  email: "testuser101@gmail.com",
  observations: "",
};

function userReducer(
  state: UserDetailsProps,
  action: UserActionProps,
): UserDetailsProps {
  if (action.type === "change-firstName")
    return { ...state, firstName: action.data };
  if (action.type === "change-lastName")
    return { ...state, lastName: action.data };
  if (action.type === "change-email") return { ...state, email: action.data };
  if (action.type === "change-observations")
    return { ...state, observations: action.data };
  return state;
}

// ================= MAIN COMPONENT =================

export default function CheckoutPage({
  roomData,
  bookingData,
  userData,
}: {
  roomData: RoomDetails;
  bookingData: BookingDataProps;
  userData: {
    email: string | null | undefined;
    full_name: string | null | undefined;
  };
}) {
  const [userDetails, dispatch] = useReducer(userReducer, {
    ...initialState,
    email: userData?.email || initialState.email,
    firstName: userData?.full_name?.split(" ")[0] || initialState.firstName,
    lastName:
      userData?.full_name?.split(" ").slice(1).join(" ") ||
      initialState.lastName,
  });

  return (
    // Added a subtle bg-gray-50 to light mode so the white card has a canvas to sit on
    <div className="min-h-screen pt-24 pb-32 font-sans selection:bg-primary/30 selection:text-foreground relative bg-gray-50/50 dark:bg-background text-foreground transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="mb-12 md:mb-16">
          <Link
            href={`/stays/${roomData.property_slug}`}
            className="inline-flex items-center text-[10px] md:text-[11px] uppercase tracking-widest font-semibold text-muted-foreground hover:text-foreground transition-colors mb-8 group"
          >
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              size={14}
              className="mr-2 group-hover:-translate-x-1 transition-transform"
              strokeWidth={2}
            />
            Return to Retreat
          </Link>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif mb-4 text-foreground">
            Secure Your Stay
          </h1>
          <p className="text-muted-foreground text-sm md:text-base tracking-wide">
            Complete your reservation details below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          {/* LEFT COLUMN: GUEST DETAILS */}
          <div className="lg:col-span-7">
            <GuestForm userDetails={userDetails} onDetailChange={dispatch} />
          </div>

          {/* RIGHT COLUMN: BOOKING SUMMARY */}
          <div className="lg:col-span-5">
            <CheckoutSummaryCard
              roomData={roomData}
              userDetails={userDetails}
              bookingData={bookingData}
            />
          </div>
        </div>

        <TrustTiles />
      </div>
    </div>
  );
}

function GuestForm({
  userDetails,
  onDetailChange,
}: {
  userDetails: UserDetailsProps;
  onDetailChange: React.Dispatch<UserActionProps>;
}) {
  // Centralized standard input classes for perfect light/dark contrast and our h-12/rounded-md rules
  const baseInputClass =
    "w-full h-12 bg-white dark:bg-input/20 border border-muted-foreground/20 dark:border-border/60 rounded-md px-4 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-300 placeholder:text-muted-foreground/50 dark:placeholder:text-muted-foreground/30 dark:shadow-none";

  return (
    <section>
      <h2 className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-bold mb-6 border-b border-border dark:border-border/60 pb-4">
        Guest Information
      </h2>
      <div className="grid gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label
              className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/80 font-semibold"
              htmlFor="firstName"
            >
              First Name
            </label>
            <input
              type="text"
              id="firstName"
              className={baseInputClass}
              placeholder="John"
              value={userDetails.firstName}
              onChange={(e) =>
                onDetailChange({
                  type: "change-firstName",
                  data: e.target.value,
                })
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <label
              className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/80 font-semibold"
              htmlFor="lastName"
            >
              Last Name
            </label>
            <input
              type="text"
              id="lastName"
              className={baseInputClass}
              placeholder="Doe"
              value={userDetails.lastName}
              onChange={(e) =>
                onDetailChange({
                  type: "change-lastName",
                  data: e.target.value,
                })
              }
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label
            className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/80 font-semibold"
            htmlFor="email"
          >
            Email Address
          </label>
          <input
            type="email"
            id="email"
            className={baseInputClass}
            placeholder="johndoe@example.com"
            value={userDetails.email}
            onChange={(e) =>
              onDetailChange({ type: "change-email", data: e.target.value })
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/80 font-semibold"
            htmlFor="observations"
          >
            Special Requests
          </label>
          <textarea
            id="observations"
            rows={4}
            className={clsx(baseInputClass, "resize-none py-4 h-auto")}
            placeholder="Arrival time, dietary restrictions, special occasions..."
            value={userDetails.observations}
            onChange={(e) =>
              onDetailChange({
                type: "change-observations",
                data: e.target.value,
              })
            }
          />
        </div>
      </div>
    </section>
  );
}

export function CheckoutSummaryCard({
  roomData,
  bookingData,
  userDetails,
}: {
  roomData: RoomDetails;
  bookingData: BookingDataProps;
  userDetails: UserDetailsProps;
}) {
  const formattedCheckIn = format(bookingData.checkIn, "MMM dd");
  const formattedCheckOut = format(bookingData.checkOut, "MMM dd, yyyy");

  // ================= PRICE CALCULATIONS =================
  const nights = differenceInDays(bookingData.checkOut, bookingData.checkIn);
  const roomTotal = roomData.price_per_night * nights * bookingData.roomCount;
  const addonsTotal = bookingData.selectedAddons.reduce((sum, addon) => {
    const addonPrice = addon.isDailyPricing
      ? addon.price * nights * bookingData.roomCount
      : addon.price;
    return sum + addonPrice;
  }, 0);
  const subtotal = roomTotal + addonsTotal;
  const taxes = subtotal * TAXES_RATE;
  const grandTotal = subtotal + taxes;

  // ================= CHECKOUT DATA FOR SERVER =================
  const checkoutData = {
    numNights: nights,
    observations: userDetails.observations,
    numAdults: bookingData.adults,
    roomsCount: bookingData.roomCount,
    basePriceAtBooking: roomTotal,
    addOnsAtBooking: addonsTotal,
    totalPriceAtBooking: grandTotal,
    room_type_id: roomData.id,
    check_in: bookingData.checkIn,
    check_out: bookingData.checkOut,
    property_id: roomData.property_id,
    email: userDetails.email,
    fullName: `${userDetails.firstName} ${userDetails.lastName}`,
  };
  const createBookingWithData = createBookingAction.bind(null, checkoutData);

  return (
    <div className="sticky top-32">
      {/* Replaced bg-secondary with explicit stark white for light mode to contrast with gray canvas */}
      <div className="bg-white dark:bg-card/20 border border-gray-200 dark:border-border/60 rounded-2xl shadow-xl dark:shadow-2xl overflow-hidden">
        {/* Cinematic Header Image */}
        <div className="w-full h-48 relative bg-muted">
          <Image
            src={roomData.thumbnail || "https://placehold.net/default.svg"}
            alt={roomData.name}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent dark:from-background/90 dark:to-transparent" />
          <div className="absolute bottom-4 left-6 pr-6">
            <p className="text-[10px] text-primary font-bold tracking-widest uppercase mb-1">
              {roomData.property_name || "GreenMist Retreat"}
            </p>
            {/* Forced text-white here since the gradient under it is always dark */}
            <h3 className="font-serif text-2xl text-white leading-none drop-shadow-md">
              {roomData.name}
            </h3>
          </div>
        </div>

        <div className="p-4 py-6 sm:p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <span className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
              Booking Details
            </span>
            {/* Injected brand color text-primary for light mode to give life to the "Edit" link */}
            <Link
              href={`/stays/${roomData?.property_slug}?checkIn=${format(bookingData.checkIn, "yyyy-MM-dd")}&checkOut=${format(bookingData.checkOut, "yyyy-MM-dd")}&room=${bookingData.room}`}
              className="text-[10px] uppercase tracking-widest text-primary hover:text-primary/80 border-b border-primary/30 dark:text-foreground dark:hover:text-muted-foreground dark:border-foreground/30 transition-colors pb-0.5"
            >
              Edit
            </Link>
          </div>

          <div className="space-y-4 mb-6">
            <SummaryRow
              icon={Calendar03Icon}
              label="Dates"
              value={
                <span className="flex flex-col text-right">
                  <span className="text-foreground font-medium text-sm">
                    {formattedCheckIn} - {formattedCheckOut}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                    {nights} {nights > 1 ? "Nights" : "Night"}
                  </span>
                </span>
              }
            />
            <SummaryRow
              icon={UserGroupIcon}
              label="Guests"
              value={
                <span className="flex flex-col text-right">
                  <span className="text-foreground font-medium text-sm">
                    {`${bookingData.adults} Adults` +
                      (bookingData.kids > 0
                        ? `, ${bookingData.kids} Kids`
                        : "")}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                    {bookingData.roomCount}{" "}
                    {bookingData.roomCount > 1 ? "Rooms" : "Room"}
                  </span>
                </span>
              }
            />
          </div>
          <Separator className="bg-gray-200 dark:bg-border/50" />

          {/* DYNAMIC PRICE BREAKDOWN */}
          <div className="pt-4 pb-6">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-muted-foreground mb-3">
              Price Breakdown
            </h3>
            <div className="space-y-4 text-sm">
              <PriceRow
                label={`${formatCurrency(roomData.price_per_night)} x ${nights} ${nights > 1 ? "nights" : "night"}`}
                value={formatCurrency(roomTotal)}
              />

              {bookingData.selectedAddons.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-foreground">
                    Selected Add-ons
                  </span>
                  {bookingData.selectedAddons.map((addon) => (
                    <div
                      key={addon.slug}
                      className="flex justify-between items-start pl-2 border-l-2 border-gray-200 dark:border-border/60 ml-1"
                    >
                      <span className="text-xs text-muted-foreground">
                        {addon.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {addon.isDailyPricing
                          ? formatCurrency(
                              addon.price * nights * bookingData.roomCount,
                            )
                          : formatCurrency(addon.price)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <PriceRow
                label="Taxes & Fees (18%)"
                value={formatCurrency(taxes)}
              />

              <Separator className="bg-gray-200 dark:bg-border/50 my-6" />

              <div className="flex justify-between items-end">
                <span className="text-foreground font-medium text-lg">
                  Grand Total
                </span>
                <div className="text-right">
                  <span className="text-3xl font-serif text-foreground block leading-none mb-1.5">
                    {formatCurrency(grandTotal)}
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    Includes all taxes
                  </span>
                </div>
              </div>
            </div>
          </div>

          <form action={createBookingWithData}>
            <input
              type="hidden"
              name="userDetailsStr"
              value={JSON.stringify(userDetails)}
            />
            <Button
              type="submit"
              // Applied Tier 1 rounded-md and the !duration-150 transition fix
              className="bg-foreground text-background h-12 px-8 hover:bg-primary hover:text-primary-foreground rounded-md transition-colors !duration-150 w-full flex items-center justify-center gap-3 shadow-md hover:shadow-lg group"
            >
              <HugeiconsIcon
                icon={LockPasswordIcon}
                size={18}
                strokeWidth={2}
                className="opacity-70 group-hover:opacity-100"
              />
              <span className="font-medium tracking-wide text-sm">
                Secure Your Stay
              </span>
            </Button>
          </form>

          <p className="text-center text-[10px] uppercase tracking-widest text-muted-foreground font-medium mt-5">
            Best price guaranteed.
          </p>
        </div>
      </div>
    </div>
  );
}

export const SummaryRow = ({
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
      <span className="text-[11px] uppercase tracking-wider font-semibold">
        {label}
      </span>
    </div>
    <div className="text-right">{value}</div>
  </div>
);

export const PriceRow = ({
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
      <span className="text-sm font-medium">{label}</span>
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

function TrustTiles() {
  return (
    // Boosted text contrast in light mode: text-gray-500
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-16 mt-16 border-t border-gray-200 dark:border-border/40 text-gray-500 dark:text-muted-foreground">
      <div className="flex flex-col items-center text-center gap-3">
        <HugeiconsIcon icon={CalendarCheck2} size={24} strokeWidth={1.5} />
        <span className="text-[11px] uppercase tracking-[0.1em] font-semibold leading-relaxed">
          Free cancellation
          <br />
          up to 48h
        </span>
      </div>
      <div className="flex flex-col items-center text-center gap-3">
        <HugeiconsIcon icon={Shield01Icon} size={24} strokeWidth={1.5} />
        <span className="text-[11px] uppercase tracking-[0.1em] font-semibold leading-relaxed">
          Secure & encrypted
          <br />
          reservation
        </span>
      </div>
      <div className="flex flex-col items-center text-center gap-3">
        <HugeiconsIcon icon={Wallet01Icon} size={24} strokeWidth={1.5} />
        <span className="text-[11px] uppercase tracking-[0.1em] font-semibold leading-relaxed">
          No payment
          <br />
          charged now
        </span>
      </div>
      <div className="flex flex-col items-center text-center gap-3">
        <HugeiconsIcon icon={Lightning} size={24} strokeWidth={1.5} />
        <span className="text-[11px] uppercase tracking-[0.1em] font-semibold leading-relaxed">
          Instant
          <br />
          confirmation
        </span>
      </div>
    </div>
  );
}
