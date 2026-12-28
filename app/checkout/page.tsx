// ================= IMPORTS =================

import { redirect } from "next/navigation";
import CheckoutPage from "../_components/checkout/checkout";
import { getAddOns, getCheckoutRoom } from "../_lib/data-service";
import { getValidDates } from "../_utils/validation";
import { format } from "date-fns";
import { getUserData } from "../_lib/auth";
import { BookingDataProps } from "@/app/_lib/types";
import {
  buildCheckoutUrl,
  distributeGuestsInRooms,
  sanitizeCheckoutQuery,
} from "@/app/_utils/booking";

// ================= MAIN COMPONENT =================

export default async function page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string }>;
}) {
  const query = await searchParams;

  const { rawCheckIn, rawCheckOut, adults, kids, room, addons } =
    sanitizeCheckoutQuery(query);

  const { checkIn, checkOut } = getValidDates(rawCheckIn, rawCheckOut);
  const formattedCheckIn = format(checkIn, "yyyy-MM-dd");
  const formattedCheckOut = format(checkOut, "yyyy-MM-dd");

  const [roomData, allAddOns] = await Promise.all([
    room
      ? getCheckoutRoom(
          new Date(formattedCheckIn),
          new Date(formattedCheckOut),
          room,
        )
      : null,
    getAddOns(),
  ]);

  const userData = await getUserData();

  if (!roomData?.length) {
    redirect("/");
  }

  const selectedAddons = allAddOns?.filter((addOn) =>
    addons?.includes(addOn.slug),
  );

  const roomsRequired = distributeGuestsInRooms(
    Number(adults),
    Number(kids),
    roomData.at(0).max_adults,
    roomData.at(0).max_kids,
  );

  if (
    roomsRequired === null ||
    roomsRequired > Number(roomData.at(0).rooms_remaining)
  ) {
    redirect(
      `/stays/${roomData?.at(0).property_slug}?checkIn=${format(checkIn, "yyyy-MM-dd")}&checkOut=${format(checkOut, "yyyy-MM-dd")}&room=${room}&adults=${adults}&kids=${kids}&showBooking=true`,
    );
  }

  const canonicalUrl = buildCheckoutUrl({
    checkIn: formattedCheckIn,
    checkOut: formattedCheckOut,
    adults: adults,
    kids: kids,
    room: room,
    roomCount: roomsRequired,
    addons: selectedAddons.map((a) => a.slug),
  });

  if (`/checkout?${new URLSearchParams(query).toString()}` !== canonicalUrl) {
    redirect(canonicalUrl);
  }

  const bookingData: BookingDataProps = {
    checkIn,
    checkOut,
    adults: adults,
    kids: kids,
    room,
    roomCount: roomsRequired,
    selectedAddons,
  };

  return (
    <div className="min-h-screen">
      <CheckoutPage
        roomData={roomData[0]}
        bookingData={bookingData}
        userData={userData}
      />
    </div>
  );
}
