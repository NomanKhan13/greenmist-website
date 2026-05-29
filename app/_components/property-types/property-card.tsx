import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { PropertyProps } from "./property-list";
import { Badge } from "@/components/ui/badge";
import clsx from "clsx";

const SUPABASE_BASE_IMG_URL = process.env.NEXT_PUBLIC_SUPABASE_BASE_IMG_URL;

export default function PropertyCard({
  property,
  index,
  queryString,
}: {
  property: PropertyProps;
  index: number;
  queryString: string;
}) {
  const isEven = index % 2 === 0;

  const getBadgeText = (slug: string) => {
    if (slug === "greenmist-tea-garden-retreat") return "TEA ESTATE";
    if (slug === "greenmist-hill-retreat") return "HILLTOP";
    return "VALLEY";
  };

  const href = `/stays/${property.slug}${queryString ? `?${queryString}` : ""}`;
  const isAvailable = property.roomTypesAvailable > 0;

  // Format the price with Indian commas (e.g., 12,000)
  const formattedPrice = new Intl.NumberFormat("en-IN").format(
    property.startsFrom,
  );

  return (
    <div
      className={`relative flex flex-col overflow-visible ${
        isEven ? "lg:flex-row" : "lg:flex-row-reverse"
      } items-center gap-0 mb-20 group/card transition-all duration-500 ${
        !isAvailable ? "grayscale opacity-90" : ""
      }`}
    >
      {/* SOLD OUT OVERLAY */}
      {!isAvailable && (
        <div
          className={`absolute inset-0 z-30 bg-black/40 p-8 flex rounded-2xl ${
            isEven ? "justify-start" : "justify-end"
          }`}
        >
          <Badge
            variant="secondary"
            className="p-4 text-sm font-medium tracking-wide shadow-lg"
          >
            Sold Out for these dates
          </Badge>
        </div>
      )}

      {/* IMAGE CONTAINER */}
      <div className="w-full lg:w-7/12 relative overflow-hidden rounded-2xl shadow-lg h-100 lg:h-125">
        <Image
          fill
          src={`${SUPABASE_BASE_IMG_URL}${property.thumbnail}`}
          alt={property.name}
          className="object-cover transition-transform duration-700 ease-in-out group-hover/card:scale-105"
        />

        {/* UNIVERSAL GLASSMORPHIC BADGE */}
        {isAvailable && (
          <div
            className={`absolute top-6 ${
              isEven ? "left-6" : "right-6"
            } px-4 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase bg-black/30 backdrop-blur-md text-white border border-white/20 z-20`}
          >
            {getBadgeText(property.slug)}
          </div>
        )}
      </div>

      {/* CONTENT CONTAINER (THE OVERLAP) */}
      <div
        className={clsx(
          "w-full lg:w-6/12 flex flex-col justify-center p-4 py-6 sm:p-8 lg:p-14 border border-border/80 bg-secondary/90 dark:bg-card/70 sm:dark:bg-card/95 backdrop-blur-xl shadow-2xl z-10",
          // Mobile styling: Stack normally with a slight negative margin to pull it up over the image
          "rounded-b-2xl lg:rounded-2xl -mt-12 mx-4 lg:mt-0 lg:mx-0",
          // Desktop styling: Execute the horizontal overlap
          isEven ? "lg:-ml-20" : "lg:-mr-20",
        )}
      >
        {/* Title & Description */}
        <div className="mb-8">
          <h3 className="text-3xl lg:text-4xl font-serif text-foreground mb-4 group-hover/card:text-primary transition-colors duration-300">
            {property.name}
          </h3>
          <p className="text-muted-foreground leading-relaxed text-sm lg:text-base">
            {property.description}
          </p>
        </div>

        {/* Highlights */}
        <div className="mb-10">
          <p className="text-[11px] uppercase tracking-[0.15em] mb-4 text-foreground font-semibold">
            What&apos;s special?
          </p>
          <div className="grid grid-cols-2 sm:flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted-foreground/80 leading-relaxed border-t border-border/60 pt-5">
            {property.highlights.map((highlight) => (
              <div key={highlight} className="flex items-center">
                <span className="text-border mr-2.5">•</span>
                <span>{highlight}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer: Price & CTA */}
        <div className="flex flex-col sm:flex-row gap-6 sm:items-end justify-between mt-auto">
          <div>
            <span className="block text-[11px] text-muted-foreground uppercase tracking-widest mb-1.5">
              Starting from
            </span>
            <span className="text-2xl font-serif text-foreground">
              ₹{formattedPrice}
            </span>
            <span className="text-sm text-muted-foreground"> / night</span>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2 w-full sm:w-auto">
            {/* Scarcity helper text */}
            {isAvailable && (
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium pr-1">
                {property.roomTypesAvailable}{" "}
                {property.roomTypesAvailable === 1 ? "Room" : "Rooms"} Available
              </span>
            )}

            {/* Primary Action Button */}
            <Button
              asChild
              disabled={!isAvailable}
              variant="secondary"
              className="group/cta bg-foreground/90 text-background h-12 px-8 hover:bg-primary hover:text-primary-foreground rounded-lg transition-all duration-300 w-full sm:w-auto"
            >
              <Link href={href}>
                <span className="text-sm font-medium tracking-wide">
                  {!isAvailable ? "Not Available" : "Select Stay"}
                </span>
                {isAvailable && (
                  <HugeiconsIcon
                    icon={ArrowUpRight}
                    size={18}
                    color="currentColor"
                    strokeWidth={1.5}
                    className="ml-2 transition-transform duration-300 group-hover/cta:translate-x-1 group-hover/cta:-translate-y-1"
                  />
                )}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
