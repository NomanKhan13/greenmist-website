import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { supabase } from "./supabase";
import { ActionResult, ReservationData } from "./types";
import { MAX_CHILDREN_PER_ADULT } from "./constants";

export const getProperties = cache(async () => {
  const { data: properties, error } = await supabase
    .from("properties")
    .select("*");
  if (error) throw new Error("Failed to load properties");
  return properties;
});

export async function getProperties2(checkIn: string, checkOut: string) {
  const { data, error } = await supabase.rpc("get_available_properties", {
    p_check_in: checkIn,
    p_check_out: checkOut,
  });

  if (error) {
    console.error("Error fetching properties:", error);
    return [];
  }
  console.log("Properties", data);

  return data;
}

export async function getPropertyDetails(propertySlug: string) {
  const { data: propertyDetails, error } = await supabase
    .from("properties")
    .select("*")
    .eq("slug", propertySlug)
    .single();
  if (error) throw new Error("Failed to load property details");
  return propertyDetails;
}

export async function getRoomTypes(propertySlug: string) {
  const { data: roomTypes, error } = await supabase
    .from("roomType")
    .select("*, properties!inner(slug)")
    .eq("properties.slug", propertySlug);
  if (error) throw new Error("Failed to load room types for property");
  return roomTypes;
}

export async function getRoomTypes2(
  propertyId: string,
  checkIn: string,
  checkOut: string,
  guestCount: { adults: number; kids: number },
) {
  const { data, error } = await supabase.rpc("get_available_rooms", {
    p_check_in: checkIn,
    p_check_out: checkOut,
    p_guest_count: Number(guestCount.adults + guestCount.kids),
    p_property_id: propertyId,
  });
  if (error) {
    console.error("Failed to load available rooms:", error);
    throw new Error("Failed to load available rooms");
  }
  return data ?? [];
}

export async function getRoomDetails(roomSlug: string | undefined | null) {
  if (!roomSlug) return;
  const { data: roomDetails, error } = await supabase
    .from("roomType")
    .select("*, properties!inner(slug)")
    .eq("slug", roomSlug)
    .maybeSingle();
  if (error) throw new Error("Failed to load room details");
  if (!roomDetails) notFound();

  return roomDetails;
}

export async function getAddOns() {
  const { data: addOns, error } = await supabase
    .from("addOns")
    .select(
      "id, name, description, price, isDailyPricing, isActive, unit, slug",
    );
  if (error) throw new Error("Failed to load add-ons");
  return addOns;
}

export async function checkAvailability(
  checkIn: Date,
  checkOut: Date,
  guests: { adults: number; children: number },
  targetRoomId?: string,
) {
  /**
   * There should be an adult per 2 children rule.
   * eg - 1 adult can accompany 2 children, 2 adults can accompany 4 children, 5 adults can accompany 10 children etc.
   * So, if the number of children exceeds twice the number of adults, we should throw an error.
   */

  if (Number(guests.children) > Number(guests.adults) * MAX_CHILDREN_PER_ADULT) {
    throw new Error(
      `Each adult can accompany up to ${MAX_CHILDREN_PER_ADULT} children. Please adjust your guest count.`,
    );
  }

  console.log(
    checkIn,
    checkOut,
    Number(guests.adults) + Number(guests.children),
    targetRoomId,
  );

  const { data: availability, error } = await supabase.rpc(
    "check_rooms_availability",
    {
      check_in_date: checkIn,
      check_out_date: checkOut,
      guest_count: Number(guests.adults) + Number(guests.children),
      target_room_type_id: targetRoomId ?? null,
    },
  );
  console.log("Availability", availability);
  if (error) throw new Error("Failed to check availability");
  return availability;
}

export async function checkAvailabilityByProperty(
  checkIn: Date,
  checkOut: Date,
  guests: { adults: number; children: number },
  propertySlug?: string | null,
  targetRoomId?: string | null,
  targetRoomSlug?: string | null,
) {
  const { data: availability, error } = await supabase.rpc("available_rooms2", {
    check_in_date: checkIn,
    check_out_date: checkOut,
    guest_count: Number(guests.adults) + Number(guests.children),
    target_property_slug: propertySlug ?? null,
    target_room_type_id: targetRoomId ?? null,
    target_room_type_slug: targetRoomSlug ?? null,
  });
  if (error) {
    console.log(error);
    throw new Error("Failed to check availability");
  }
  // console.log("FROM data service ", availability);
  return availability;
}

export async function getCheckoutRoom(
  checkIn: Date,
  checkOut: Date,
  roomSlug: string,
) {
  const { data, error } = await supabase.rpc("get_checkout_room_data", {
    p_room_slug: roomSlug,
    p_check_in: checkIn,
    p_check_out: checkOut,
  });

  if (error) {
    console.error("Error fetching room data for checkout:", error);
    return null;
  }

  return data;
}

export async function createBooking(
  bookingData: ReservationData,
): Promise<ActionResult<ReservationData & { id?: string }>> {
  const { data: booking, error } = await supabase
    .from("bookings")
    .insert([bookingData])
    .select()
    .single();

  if (error || !booking) {
    console.error("ERROR CREATING BOOKING", error);
    return { ok: false, error: "Booking could not be created" };
  }

  return { ok: true, data: booking };
}

export async function bookingExist(bookingCode: string) {
  const { data: booking, error } = await supabase
    .from("bookings")
    .select(
      "*, properties!inner(name, thumbnail), roomType(name, pricePerNight)",
    )
    .eq("booking_code", bookingCode)
    .single();

  if (error) {
    console.error("ERROR FETCHING BOOKING", error);
    return null;
  }

  return booking;
}

export async function existingBookedRooms(
  dates: { dateFrom: string; dateTo: string },
  roomTypeId: string | null | undefined,
): Promise<ActionResult<number>> {
  if (!roomTypeId) {
    return { ok: false, error: "Room type ID is required." };
  }

  if (
    !dates ||
    typeof dates.dateFrom !== "string" ||
    typeof dates.dateTo !== "string"
  ) {
    return {
      ok: false,
      error: "Valid check-in and check-out dates are required.",
    };
  }

  const cleanCheckIn = dates.dateFrom.slice(0, 10);
  const cleanCheckOut = dates.dateTo.slice(0, 10);
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  if (
    !isoDate.test(cleanCheckIn) ||
    !isoDate.test(cleanCheckOut) ||
    cleanCheckOut <= cleanCheckIn
  ) {
    return {
      ok: false,
      error: "Valid check-in and check-out dates are required.",
    };
  }

  const { data: roomData, error: roomError } = await supabase
    .from("roomType")
    .select("totalRooms")
    .eq("id", roomTypeId)
    .single();

  if (roomError || !roomData) {
    console.error("ERROR FETCHING ROOM TYPE", roomError);
    return { ok: false, error: "Failed to fetch room type details." };
  }

  const { data: bookingData, error: bookingError } = await supabase
    .from("bookings")
    .select("roomsCount.sum()")
    .eq("room_type_id", roomTypeId)
    .eq("status", "CONFIRMED")
    .lt("check_in", cleanCheckOut)
    .gt("check_out", cleanCheckIn)
    .maybeSingle();

  if (bookingError) {
    console.error("ERROR IN BOOKING COUNT", bookingError);
    return { ok: false, error: "Failed to check existing bookings." };
  }

  const bookedRoomsCount = bookingData?.sum || 0;
  const totalRooms = roomData.totalRooms || 0;
  const remainingRooms = totalRooms - bookedRoomsCount;

  return { ok: true, data: remainingRooms };
}
