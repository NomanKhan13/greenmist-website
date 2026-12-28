"use server";
import { customAlphabet } from "nanoid/non-secure";
import { createBooking, existingBookedRooms } from "./data-service";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ActionResult, ReservationData } from "./types";
import { MAX_BOOKING_ADULTS } from "./constants";
import { createClient } from "./supabase-server";

export async function checkRemainingRoomsAction(
  dates: { dateFrom: string; dateTo: string },
  roomTypeId: string | null | undefined,
): Promise<ActionResult<number>> {
  if (!roomTypeId || typeof roomTypeId !== "string") {
    return { ok: false, error: "Room type ID is required." };
  }
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  if (
    !dates ||
    typeof dates.dateFrom !== "string" ||
    typeof dates.dateTo !== "string" ||
    !isoDate.test(dates.dateFrom) ||
    !isoDate.test(dates.dateTo) ||
    dates.dateTo <= dates.dateFrom
  ) {
    return {
      ok: false,
      error: "Valid check-in and check-out dates are required.",
    };
  }
  try {
    return await existingBookedRooms(dates, roomTypeId);
  } catch {
    return { ok: false, error: "Failed to check room availability." };
  }
}

export async function createBookingAction(
  bookingData: Omit<
    ReservationData,
    "booking_code" | "status" | "isPaid" | "guestId"
  >,
): Promise<ActionResult<never>> {
  const fullName = bookingData.fullName?.trim();
  const email = bookingData.email?.trim();

  if (
    !fullName ||
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !bookingData.check_in ||
    !bookingData.check_out
  )
    return { ok: false, error: "Missing required booking details." };

  const generateBookingCode = customAlphabet(
    "23456789ABCDEFGHJKLMNPQRSTUVWXYZ",
    6,
  );
  const booking_code = `GM-${generateBookingCode()}`;

  if (bookingData.numAdults > MAX_BOOKING_ADULTS)
    return {
      ok: false,
      error: `Cannot book for more than ${MAX_BOOKING_ADULTS} guests.`,
    };

  // console.log(bookingData.booking_code);
  // if (bookingData.booking_code) {
  //   const bookingAlreadyExists = await bookingExist(bookingData.booking_code);
  //   console.log("Does it exist?", bookingAlreadyExists);
  //   if (bookingAlreadyExists) {
  //     redirect(`booking-success/${bookingData.booking_code}`);
  //   }
  // }

  const status = "unconfirmed";
  const isPaid = false;
  const guestId = null; // change later

  const mergedBookingData = {
    ...bookingData,
    fullName,
    email,
    booking_code,
    status,
    isPaid,
    guestId,
  };

  const result = await createBooking(mergedBookingData);

  if (!result.ok) return { ok: false, error: result.error };
  // do this later
  // revalidatePath(`/stays/${bookingData.slug}`)
  redirect(`/booking-success/${booking_code}`);

  // check guest info
  // create nano-id
  // Make DB call and get room details
  // what I need to create a booking
  //      id(auto gen), booking_code(use nanoid), numNights(gfhf), status(set to unconfirmed),
  //      observation(gfhf), isPaid(set to false), guestId(set to null for now, change when you add auth)
  //      roomsCount(calc using guests and cap of room), basePriceAtBooking(get from DB),
  //      addOnsAtBooking(gfhf), totalPriceAtBooking(calc), roomTypeId(get from DB), checkIn(gfhf),
  //      checkout(gfhf), propertyId(get from DB),
}

export async function deleteReservationAction(
  reservationIdToDelete: string,
): Promise<ActionResult<void>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      error: "Only authenticated guests can delete their reservations.",
    };
  }

  const { error: deleteError } = await supabase
    .from("bookings")
    .delete()
    .eq("id", reservationIdToDelete)
    .eq("email", user.email);

  if (deleteError) {
    console.error("Delete error:", deleteError);
    return {
      ok: false,
      error: "Failed to delete the reservation. Please try again.",
    };
  }

  revalidatePath(`/account/reservation`);

  return { ok: true, data: undefined };
}

export async function updateReservation(payload: {
  id: string;
  check_in: string;
  check_out: string;
  numNights: number;
  numAdults: number;
  numKids: number;
  roomsCount: number;
  basePriceAtBooking: number;
  addOnsAtBooking: number;
  totalPriceAtBooking: number;
  updatedAt: Date;
  add_ons: { isDailyPricing: boolean; price: number; id: string }[];
}): Promise<ActionResult<void>> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user)
      return {
        ok: false,
        error: "You must be logged in to modify a reservation.",
      };

    const { error: updateError } = await supabase
      .from("bookings")
      .update(payload)
      .eq("id", payload.id)
      .eq("email", user.email);

    if (updateError) {
      console.error("Database update error:", updateError);
      return {
        ok: false,
        error: "Failed to update the reservation. Please try again.",
      };
    }

    revalidatePath("/account/reservations");

    return {
      ok: true,
      data: undefined,
    };
  } catch (error: unknown) {
    console.error("Action error:", error);
    return {
      ok: false,
      error: "An unexpected error occurred. Please try again.",
    };
  }
}
