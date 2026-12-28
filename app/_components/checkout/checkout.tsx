"use client";

// ================= IMPORTS =================
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Calendar03Icon,
  CalendarCheck2,
  CalendarCheckIn01Icon,
  Clock01Icon,
  Lightning,
  Shield01Icon,
  UserGroupIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { differenceInDays, format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import React, { useReducer, useState, useTransition } from "react";
import { toast } from "sonner";
import { createBookingAction } from "../../_lib/booking-actions";
import { TAX_RATE } from "@/app/_lib/constants";
import { BookingDataProps, RoomDetails } from "@/app/_lib/types";
import { formatCurrency } from "@/app/_utils/format";
import {
  PriceRow,
  SummaryRow,
} from "@/app/_components/booking-summary/row-primitives";
import clsx from "clsx";

// ================= TYPES =================
type UserDetailsProps = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  observations: string;
};

type UserActionProps =
  | { type: "change-firstName"; data: string }
  | { type: "change-lastName"; data: string }
  | { type: "change-email"; data: string }
  | { type: "change-phone"; data: string }
  | { type: "change-observations"; data: string };

// ================= REDUCER =================
const initialState: UserDetailsProps = {
  firstName: "John",
  lastName: "Doe",
  email: "testuser101@gmail.com",
  phone: "",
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
  if (action.type === "change-phone") return { ...state, phone: action.data };
  if (action.type === "change-observations")
    return { ...state, observations: action.data };
  return state;
}

// ================= MAIN COMPONENT =================

type GuestFormErrors = {
  fullName?: string;
  email?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  const [formErrors, setFormErrors] = useState<GuestFormErrors>({});

  function handleDetailChange(action: UserActionProps) {
    dispatch(action);
    if (
      action.type === "change-firstName" ||
      action.type === "change-lastName"
    ) {
      setFormErrors((prev) => ({ ...prev, fullName: undefined }));
    }
    if (action.type === "change-email") {
      setFormErrors((prev) => ({ ...prev, email: undefined }));
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-24 md:pb-28 font-sans selection:bg-primary/30 selection:text-foreground relative bg-gray-50/50 dark:bg-background text-foreground transition-colors">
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
          <h1 className="text-4xl md:text-5xl font-serif font-medium tracking-wide leading-[1.12] mb-4 text-foreground">
            Secure Your Stay.
          </h1>
          <p className="text-muted-foreground text-sm md:text-base tracking-wide">
            Complete your reservation details below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* LEFT COLUMN: GUEST DETAILS */}
          <div className="lg:col-span-7">
            <GuestForm
              userDetails={userDetails}
              onDetailChange={handleDetailChange}
              errors={formErrors}
            />
            <ArrivalAndCancellationNote />
          </div>

          {/* RIGHT COLUMN: BOOKING SUMMARY */}
          <div className="lg:col-span-5">
            <CheckoutSummaryCard
              roomData={roomData}
              userDetails={userDetails}
              bookingData={bookingData}
              onValidationError={setFormErrors}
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
  errors = {},
}: {
  userDetails: UserDetailsProps;
  onDetailChange: (action: UserActionProps) => void;
  errors?: GuestFormErrors;
}) {
  const baseInputClass =
    "w-full h-12 bg-white dark:bg-input/20 border border-border dark:border-white/[0.12] rounded-md px-4 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-300 placeholder:text-muted-foreground/75 dark:placeholder:text-muted-foreground/80 dark:shadow-none";

  return (
    <section>
      <h2 className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-6 border-b border-border/70 dark:border-white/[0.08] pb-4">
        Guest Information
      </h2>
      <div className="grid gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label
              className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold"
              htmlFor="firstName"
            >
              First Name
            </label>
            <input
              type="text"
              id="firstName"
              required
              aria-invalid={!!errors.fullName}
              aria-describedby={errors.fullName ? "fullName-error" : undefined}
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
            {errors.fullName && (
              <p id="fullName-error" className="text-xs text-destructive">
                {errors.fullName}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label
              className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label
              className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold"
              htmlFor="email"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              required
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={baseInputClass}
              placeholder="johndoe@example.com"
              value={userDetails.email}
              onChange={(e) =>
                onDetailChange({ type: "change-email", data: e.target.value })
              }
            />
            {errors.email && (
              <p id="email-error" className="text-xs text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label
              className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold"
              htmlFor="phone"
            >
              Phone / WhatsApp Number
              <span className="ml-1.5 font-normal normal-case tracking-normal text-muted-foreground/70">
                (Optional)
              </span>
            </label>
            <input
              type="tel"
              id="phone"
              className={baseInputClass}
              placeholder="+91 98765 43210"
              value={userDetails.phone}
              onChange={(e) =>
                onDetailChange({ type: "change-phone", data: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label
            className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold"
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

function ArrivalAndCancellationNote() {
  const notes = [
    {
      icon: Clock01Icon,
      text: "Check-in 2:00 PM · Check-out 11:00 AM",
    },
    {
      icon: CalendarCheckIn01Icon,
      text: "Free cancellation up to 48 hours before check-in",
    },
    {
      icon: Wallet01Icon,
      text: "No payment charged today — settle directly at the retreat",
    },
  ];

  return (
    <div className="mt-10 pt-8 border-t border-border/60 dark:border-white/[0.06]">
      <h3 className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-4">
        Arrival &amp; Cancellation
      </h3>
      <ul className="space-y-3">
        {notes.map((item) => (
          <li
            key={item.text}
            className="flex items-start gap-3 text-sm text-muted-foreground"
          >
            <HugeiconsIcon
              icon={item.icon}
              size={16}
              strokeWidth={1.5}
              color="currentColor"
              className="mt-0.5 shrink-0 text-foreground/65"
            />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CheckoutSummaryCard({
  roomData,
  bookingData,
  userDetails,
  onValidationError,
}: {
  roomData: RoomDetails;
  bookingData: BookingDataProps;
  userDetails: UserDetailsProps;
  onValidationError?: (errors: GuestFormErrors) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const formattedCheckIn = format(bookingData.checkIn, "MMM d");
  const formattedCheckOut = format(bookingData.checkOut, "MMM d, yyyy");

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
  const taxes = subtotal * TAX_RATE;
  const grandTotal = subtotal + taxes;

  const guestsLabel = `${bookingData.adults} ${
    bookingData.adults === 1 ? "Adult" : "Adults"
  }${
    bookingData.kids > 0
      ? `, ${bookingData.kids} ${bookingData.kids === 1 ? "Kid" : "Kids"}`
      : ""
  }`;

  // TODO: Move phone to a dedicated public.bookings.phone column in Phase 3 migration.
  const trimmedPhone = userDetails.phone.trim();
  const trimmedObs = userDetails.observations.trim();
  const combinedObservations = trimmedPhone
    ? trimmedObs
      ? `Phone/WhatsApp: ${trimmedPhone}\n${trimmedObs}`
      : `Phone/WhatsApp: ${trimmedPhone}`
    : trimmedObs;

  // ================= CHECKOUT DATA FOR SERVER =================
  const trimmedFirst = userDetails.firstName.trim();
  const trimmedLast = userDetails.lastName.trim();
  const trimmedEmail = userDetails.email.trim();
  const fullName = `${trimmedFirst} ${trimmedLast}`.trim();

  const checkoutData = {
    numNights: nights,
    observations: combinedObservations,
    numAdults: bookingData.adults,
    roomsCount: bookingData.roomCount,
    basePriceAtBooking: roomTotal,
    addOnsAtBooking: addonsTotal,
    totalPriceAtBooking: grandTotal,
    room_type_id: roomData.id,
    check_in: bookingData.checkIn,
    check_out: bookingData.checkOut,
    property_id: roomData.property_id,
    email: trimmedEmail,
    fullName,
  };

  function handleSubmit() {
    const errors: GuestFormErrors = {};
    if (!fullName) {
      errors.fullName = "Please enter your name.";
    }
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (errors.fullName || errors.email) {
      onValidationError?.(errors);
      toast.error("Please enter your name and a valid email address.");
      return;
    }
    onValidationError?.({});

    startTransition(async () => {
      try {
        const result = await createBookingAction(checkoutData);
        if (result && !result.ok) {
          toast.error(result.error);
        }
      } catch (error) {
        unstable_rethrow(error);
        toast.error("Something went wrong while creating your booking.");
      }
    });
  }

  return (
    <div className="sticky top-28">
      <div className="bg-white dark:bg-card/95 border border-border/70 dark:border-white/[0.08] rounded-2xl shadow-xl dark:shadow-2xl dark:shadow-black/40 overflow-hidden">
        {/* Cinematic Header Image */}
        <div className="w-full h-48 relative bg-muted">
          <Image
            src={roomData.thumbnail || "https://placehold.net/default.svg"}
            alt={roomData.name}
            fill
            sizes="(max-width: 1024px) 100vw, 460px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/45 to-black/10" />
          <div className="absolute bottom-4 left-6 pr-6">
            <p className="text-[10px] text-white/80 font-semibold tracking-[0.18em] uppercase mb-1.5">
              {roomData.property_name || "GreenMist Retreat"}
            </p>
            <h3 className="font-serif text-2xl text-white leading-none drop-shadow-md">
              {roomData.name}
            </h3>
          </div>
        </div>

        <div className="p-4 py-6 sm:p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Booking Details
            </span>
            <Link
              href={`/stays/${roomData?.property_slug}?checkIn=${format(bookingData.checkIn, "yyyy-MM-dd")}&checkOut=${format(bookingData.checkOut, "yyyy-MM-dd")}&adults=${bookingData.adults}&kids=${bookingData.kids}&room=${bookingData.room}`}
              className="text-[10px] uppercase tracking-widest text-foreground/75 hover:text-foreground border-b border-foreground/25 hover:border-foreground/50 transition-colors pb-0.5"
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
                  <span className="text-foreground font-medium text-sm tabular-nums">
                    {formattedCheckIn} - {formattedCheckOut}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 tabular-nums">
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
                  <span className="text-foreground font-medium text-sm tabular-nums">
                    {guestsLabel}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5 tabular-nums">
                    {bookingData.roomCount}{" "}
                    {bookingData.roomCount > 1 ? "Rooms" : "Room"}
                  </span>
                </span>
              }
            />
          </div>
          <Separator className="bg-border/70 dark:bg-white/[0.08]" />

          {/* DYNAMIC PRICE BREAKDOWN */}
          <div className="pt-5 pb-6">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-4">
              Price Breakdown
            </h3>
            <div className="space-y-3.5 text-sm">
              <PriceRow
                label={`${formatCurrency(roomData.price_per_night)} x ${nights} ${nights === 1 ? "night" : "nights"}${bookingData.roomCount > 1 ? ` x ${bookingData.roomCount} rooms` : ""}`}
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

              {bookingData.selectedAddons.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    Selected Add-ons
                  </span>
                  {bookingData.selectedAddons.map((addon) => (
                    <div
                      key={addon.slug}
                      className="flex justify-between items-start pl-3 border-l border-border dark:border-white/15 ml-1"
                    >
                      <span className="text-xs text-muted-foreground">
                        {addon.name}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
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
                label={`Taxes & Fees (${Math.round(TAX_RATE * 100)}%)`}
                value={formatCurrency(taxes)}
                labelClassName="text-sm text-muted-foreground font-medium"
              />

              <Separator className="bg-border/70 dark:bg-white/[0.08] my-5" />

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

          <form action={handleSubmit}>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] h-12 px-8 rounded-xl transition-all duration-200 w-full flex items-center justify-center gap-2.5 shadow-sm group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className="font-medium tracking-wide text-sm">
                {isPending ? "Confirming Reservation..." : "Confirm Reservation"}
              </span>
              {!isPending && (
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={18}
                  strokeWidth={1.75}
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              )}
            </Button>
          </form>

          <p className="text-center text-[11px] text-muted-foreground tracking-wide mt-4">
            Best Rate Guaranteed · No payment charged now
          </p>
        </div>
      </div>
    </div>
  );
}

function TrustTiles() {
  const items = [
    {
      icon: CalendarCheck2,
      title: "Free Cancellation",
      subtitle: "Up to 48 hrs before check-in",
    },
    {
      icon: Shield01Icon,
      title: "Secure Reservation",
      subtitle: "Encrypted booking details",
    },
    {
      icon: Wallet01Icon,
      title: "No Payment Now",
      subtitle: "Pay directly at the retreat",
    },
    {
      icon: Lightning,
      title: "Instant Confirmation",
      subtitle: "Immediate booking confirmation",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-14 mt-20 border-t border-border/60 dark:border-white/[0.06]">
      {items.map((item) => (
        <div key={item.title} className="flex flex-col gap-2.5">
          <HugeiconsIcon
            icon={item.icon}
            size={20}
            strokeWidth={1.4}
            color="currentColor"
            className="text-foreground/65"
          />
          <h3 className="font-serif text-base font-medium text-foreground">
            {item.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {item.subtitle}
          </p>
        </div>
      ))}
    </div>
  );
}
