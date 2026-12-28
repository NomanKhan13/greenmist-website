export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type AddOnProps = {
  id: string;
  name: string;
  description: string;
  price: number;
  isDailyPricing: boolean;
  isActive: boolean;
  unit: number;
  slug: string;
};

export interface RoomDetails {
  id: string;
  name: string;
  description: string | null;
  ideal_for: string | null;
  price_per_night: number;
  thumbnail: string | null;
  max_adults: number;
  max_kids: number;
  is_active: boolean;
  slug: string;
  size: number;
  bed_type: string;
  bed_count: number;
  total_rooms: number;
  rooms_remaining: number;
  property_slug?: string;
  property_id: string;
  property_name?: string;
}

export type BookingDataProps = {
  checkIn: Date;
  checkOut: Date;
  adults: number;
  kids: number;
  room: string | null;
  roomCount: number;
  selectedAddons: AddOnProps[];
};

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

export type ReservationProp = {
  id: string;
  booking_code: string;
  status: string;
  check_in: string;
  check_out: string;
  numAdults: number;
  numKids: number;
  roomsCount: number;
  totalPriceAtBooking?: number | null;
  add_ons: { id: string; isDailyPricing: boolean; price: number }[] | null;
  properties:
    | { name: string; slug: string }
    | { name: string; slug: string }[]
    | null;
  roomType:
    | {
        name: string;
        pricePerNight: number;
        id: string;
        maxAdults: number;
        maxKids: number;
      }
    | {
        name: string;
        pricePerNight: number;
        id: string;
        maxAdults: number;
        maxKids: number;
      }[]
    | null;
};

export type StayOptionsBookingProps = {
  checkIn: Date;
  checkOut: Date;
  adults: number;
  kids: number;
};
