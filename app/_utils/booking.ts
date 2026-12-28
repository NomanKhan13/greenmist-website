import {
  DEFAULT_ADULTS,
  DEFAULT_KIDS,
  MAX_ADULTS_QUERY,
  MAX_KIDS_QUERY,
} from "../_lib/constants";

export function distributeGuestsInRooms(
  adults: number,
  kids: number,
  max_adults: number,
  max_kids: number,
) {
  if (adults <= 0 || kids < 0 || max_adults <= 0 || max_kids < 0) return null;
  if (max_kids === 0 && kids > 0) return null;

  const adultRoomsReq = Math.ceil(adults / max_adults);
  const kidRoomsReq = max_kids > 0 ? Math.ceil(kids / max_kids) : 0;

  if (adults < kidRoomsReq) {
    return null;
  }

  return Math.max(adultRoomsReq, kidRoomsReq);
}

export function sanitizeCheckoutQuery(query: {
  checkIn?: string;
  checkOut?: string;
  adults?: string;
  kids?: string;
  room?: string;
  roomCount?: string;
  addons?: string;
}) {
  const parsedAdults = Number(query.adults);
  const adults = Number.isFinite(parsedAdults)
    ? Math.min(MAX_ADULTS_QUERY, Math.max(1, Math.trunc(parsedAdults)))
    : DEFAULT_ADULTS;
  const parsedKids = Number(query.kids);
  const kids = Number.isFinite(parsedKids)
    ? Math.min(MAX_KIDS_QUERY, Math.max(0, Math.trunc(parsedKids)))
    : DEFAULT_KIDS;
  const parsedRoomCount = Number(query.roomCount);
  const roomCount = Number.isFinite(parsedRoomCount)
    ? Math.max(1, Math.trunc(parsedRoomCount))
    : 1;
  const addons = query.addons ? query.addons.split(",").filter(Boolean) : [];

  return {
    rawCheckIn: query.checkIn,
    rawCheckOut: query.checkOut,
    adults,
    kids,
    room: query.room ?? null,
    roomCount,
    addons,
  };
}

export function buildCheckoutUrl(data: {
  checkIn: string;
  checkOut: string;
  adults: number;
  kids: number;
  room: string | null;
  roomCount: number;
  addons: string[];
}) {
  const params = new URLSearchParams();

  params.set("checkIn", data.checkIn);
  params.set("checkOut", data.checkOut);
  params.set("adults", String(data.adults));
  params.set("kids", String(data.kids));

  if (data.room) params.set("room", data.room);

  params.set("roomCount", String(data.roomCount));

  if (data.addons.length) {
    params.set("addons", data.addons.join(","));
  }

  return `/checkout?${params.toString()}`;
}
