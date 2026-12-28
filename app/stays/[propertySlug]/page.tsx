import PropertyHero from "@/app/_components/property-detail/property-hero";
import PropertyIntro from "@/app/_components/property-detail/property-intro";
import PropertyRooms from "@/app/_components/property-detail/property-rooms";
import { getPropertyDetails } from "@/app/_lib/data-service";
import { getValidDates } from "@/app/_utils/validation";
import { sanitizeCheckoutQuery } from "@/app/_utils/booking";
import { format } from "date-fns";
import { redirect } from "next/navigation";

function isCanonicalQuery(
  query: Record<string, string | string[] | undefined>,
  canonicalParams: URLSearchParams,
) {
  const canonicalKeys = Array.from(canonicalParams.keys());
  if (Object.keys(query).length !== canonicalKeys.length) return false;
  return canonicalKeys.every((key) => {
    const raw = query[key];
    return typeof raw === "string" && raw === canonicalParams.get(key);
  });
}

function buildRoomUrl(
  propertySlug: string,
  checkIn: string,
  checkOut: string,
  adults: number,
  kids: number,
  room?: string | null,
  showBooking?: string,
) {
  const params = new URLSearchParams();
  params.set("checkIn", checkIn);
  params.set("checkOut", checkOut);
  params.set("adults", String(adults));
  params.set("kids", String(kids));
  if (room) params.set("room", room);
  if (showBooking) params.set("showBooking", showBooking);
  return { url: `/stays/${propertySlug}?${params.toString()}`, params };
}

export default async function PropertyDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ propertySlug: string }>;
  searchParams: Promise<{ [key: string]: string }>;
}) {
  const { propertySlug } = await params;
  const propertyDetails = await getPropertyDetails(propertySlug);

  const query = await searchParams;
  const data = sanitizeCheckoutQuery(query);

  const { checkIn, checkOut } = getValidDates(
    data.rawCheckIn,
    data.rawCheckOut,
  );
  const guests = {
    adults: data.adults,
    kids: data.kids,
  };
  const selectedRoomSlug = Array.isArray(query?.["room"])
    ? String(query?.["room"].at(0))
    : String(query?.["room"]);

  const showBooking = query.showBooking === "true" ? "true" : undefined;

  const { url: canonicalUrl, params: canonicalParams } = buildRoomUrl(
    propertySlug,
    format(checkIn, "yyyy-MM-dd"),
    format(checkOut, "yyyy-MM-dd"),
    data.adults,
    data.kids,
    data.room,
    showBooking,
  );

  if (!isCanonicalQuery(query, canonicalParams)) {
    redirect(canonicalUrl);
  }

  return (
    <section className="min-h-screen bg-background text-foreground pb-24 md:pb-28">
      <PropertyHero
        name={propertyDetails?.name}
        location={propertyDetails?.location}
        thumbnail={propertyDetails?.thumbnail}
        startsFrom={propertyDetails?.startsFrom}
      />
      <div className="max-w-7xl mx-auto mt-16 px-4 md:px-12 grid gap-16 md:gap-24 lg:gap-28">
        <PropertyIntro
          description={propertyDetails.description}
          highlights={propertyDetails.highlights}
        />
        <PropertyRooms
          initialCheckIn={checkIn}
          initialCheckOut={checkOut}
          initialGuest={guests}
          propertyId={propertyDetails.id}
          propertyName={propertyDetails.name}
          selectedRoomSlug={selectedRoomSlug}
        />
      </div>
    </section>
  );
}
