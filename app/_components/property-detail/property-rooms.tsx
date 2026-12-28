import RoomsList from "./rooms-list";
import { BookingStrip } from "../booking-strip/booking-strip";
import { Suspense } from "react";
import GreenMistLoaderMini from "../greenmist-loader-mini";
import StepCounter from "../step-counter";

export default async function PropertyRooms({
  selectedRoomSlug,
  initialCheckIn,
  initialCheckOut,
  initialGuest,
  propertyId,
  propertyName,
}: {
  selectedRoomSlug: string;
  initialCheckIn: Date;
  initialCheckOut: Date;
  initialGuest: {
    adults: number;
    kids: number;
  };
  propertyId: string;
  propertyName?: string;
}) {
  return (
    <div>
      <div className="mb-8 md:mb-12 text-center">
        <span className="block text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase mb-3">
          The Collection
        </span>
        <h2 className="text-3xl md:text-5xl font-serif font-medium tracking-wide leading-[1.12] text-foreground">
          Pick Your Perfect Stay.
        </h2>
      </div>
      <StepCounter step={2} label="Select the room type" fullWidth />
      <div id="date-guest-selector" className="mb-10 scroll-mt-28">
        <Suspense
          fallback={
            <div className="w-full h-20 rounded-2xl bg-secondary/40 animate-pulse" />
          }
        >
          <BookingStrip
            defaultCheckIn={initialCheckIn}
            defaultCheckOut={initialCheckOut}
            fullWidth
          />
        </Suspense>
      </div>
      <Suspense fallback={<GreenMistLoaderMini />}>
        <RoomsList
          selectedRoomSlug={selectedRoomSlug}
          checkIn={initialCheckIn}
          checkOut={initialCheckOut}
          guests={initialGuest}
          propertyId={propertyId}
          propertyName={propertyName}
        />
      </Suspense>
    </div>
  );
}
