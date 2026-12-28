import { format } from "date-fns";
import { getAddOns, getRoomTypes2 } from "@/app/_lib/data-service";
import RoomCard from "./room-card";
import BookingSheet from "../booking-drawer/booking-drawer";
import { BookingBar } from "../booking-bar";
import { GuestCountProp } from "../useBookingSearch";
import { RoomDetails } from "@/app/_lib/types";
import { distributeGuestsInRooms } from "@/app/_utils/booking";

export default async function RoomsList({
  selectedRoomSlug,
  checkIn,
  checkOut,
  guests,
  propertyId,
  propertyName,
}: {
  selectedRoomSlug: string;
  checkIn: Date;
  checkOut: Date;
  guests: GuestCountProp;
  propertyId: string;
  propertyName?: string;
}) {
  const [roomTypes, addOns] = await Promise.all([
    getRoomTypes2(
      propertyId,
      format(checkIn, "yyyy-MM-dd"),
      format(checkOut, "yyyy-MM-dd"),
      guests,
    ),
    getAddOns(),
  ]);

  let selectedRoom = null;
  selectedRoom = roomTypes.find((r: RoomDetails) => {
    const roomsRequired = distributeGuestsInRooms(
      guests.adults,
      guests.kids,
      r.max_adults,
      r.max_kids,
    );
    const isRoomAvailable =
      r.is_active && roomsRequired ? roomsRequired <= r.rooms_remaining : false;

    return r.slug === selectedRoomSlug && isRoomAvailable;
  });
  const sortedRooms = [...roomTypes].sort(
    (a: RoomDetails, b: RoomDetails) =>
      Number(a.price_per_night) - Number(b.price_per_night),
  );

  return (
    <div className="flex flex-col scroll-m-32" id="room-collection-section">
      {sortedRooms.map((room: RoomDetails) => {
        const roomsRequired = distributeGuestsInRooms(
          guests.adults,
          guests.kids,
          room.max_adults,
          room.max_kids,
        );
        return (
          <RoomCard
            key={room.slug}
            room={room}
            roomsRequired={roomsRequired}
          />
        );
      })}
      <BookingSheet
        key={selectedRoom?.slug ?? "none"}
        roomDetails={selectedRoom}
        addOns={addOns}
        propertyName={propertyName}
      />
      <BookingBar
        name={selectedRoom?.name}
        price={selectedRoom?.price_per_night}
      />
    </div>
  );
}
