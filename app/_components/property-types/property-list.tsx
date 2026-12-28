import { getProperties2 } from "@/app/_lib/data-service";
import PropertyCard from "./property-card";
import { StayOptionsBookingProps } from "@/app/_lib/types";
import { format } from "date-fns";

export type PropertyProps = {
  id: string;
  name: string;
  slug: string;
  location: string;
  description: string;
  thumbnail: string;
  isActive: boolean;
  highlights: string[];
  startsFrom: number;
  title: string;
  roomTypesAvailable: number;
};

async function PropertyGrid({ data }: { data: StayOptionsBookingProps }) {
  const formattedCheckIn = format(data.checkIn, "yyyy-MM-dd");
  const formattedCheckOut = format(data.checkOut, "yyyy-MM-dd");

  const properties = await getProperties2(formattedCheckIn, formattedCheckOut);

  const params = new URLSearchParams({
    checkIn: formattedCheckIn,
    checkOut: formattedCheckOut,
    adults: String(data.adults),
    kids: String(data.kids),
  });

  const queryString = params.toString();

  return (
    <section className="pt-10 md:pt-16">
      <div className="grid">
        {properties.map((property: PropertyProps, idx: number) => {
          return (
            <PropertyCard
              key={property.id}
              property={property}
              index={idx}
              queryString={queryString}
            />
          );
        })}
      </div>
    </section>
  );
}

export default PropertyGrid;
