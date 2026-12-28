import { Suspense } from "react";
import Image from "next/image";
import heroImg from "@/public/gm-hero-bg.jpg";
import { getProperties } from "../_lib/data-service";
import { getValidDates } from "../_utils/validation";
import { BookingStrip } from "./booking-strip/booking-strip";

export default async function Hero() {
  const { checkIn, checkOut } = getValidDates();
  const properties = await getProperties();
  const retreats = properties.map((property) => ({
    name: property.name,
    slug: property.slug,
  }));

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      <Image
        src={heroImg}
        placeholder="blur"
        alt="Misty tea plantation in Munnar"
        fill
        className="object-cover z-0"
        priority
        quality={90}
      />
      <div className="absolute inset-0 z-0 bg-black/30" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_66%_48%_at_50%_40%,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.42)_48%,rgba(0,0,0,0.12)_72%,transparent_100%)]" />
      <div className="absolute inset-x-0 top-0 h-40 z-0 bg-linear-to-b from-black/55 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 z-0 bg-linear-to-t from-[#0c0a09] to-transparent" />

      <div className="relative z-10 flex w-full max-w-7xl flex-col items-center px-4 sm:px-6 pb-6 lg:px-8 mt-32 lg:mt-16 ">
        <div className="mb-6 flex items-center space-x-2 text-stone-50/95 text-sm tracking-widest uppercase font-medium">
          <span className="h-px w-8 bg-stone-50/60"></span>
          <span>Award-Winning Estates</span>
          <span className="h-px w-8 bg-stone-50/60"></span>
        </div>

        <div className="text-center space-y-6 mb-16 max-w-3xl">
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium leading-tighter tracking-wide text-stone-50 drop-shadow-lg text-balance">
            Discover the Pure, Natural Luxury of Munnar.
          </h1>

          <p className="text-lg sm:text-xl leading-relaxed text-stone-50/95 font-light drop-shadow-sm">
            Find peace and calm at our three unique retreats nestled in the
            misty hills. Where luxury meets nature.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="w-full max-w-5xl mx-auto h-20 rounded-2xl bg-secondary/40 animate-pulse" />
          }
        >
          <BookingStrip
            defaultCheckIn={checkIn}
            defaultCheckOut={checkOut}
            navigateToPage="stays"
            showRetreatSelect
            retreats={retreats}
          />
        </Suspense>
      </div>
    </section>
  );
}
