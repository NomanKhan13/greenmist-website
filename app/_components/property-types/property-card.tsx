import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { PropertyProps } from "./property-list";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/app/_utils/format";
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
  const href = `/stays/${property.slug}${queryString ? `?${queryString}` : ""}`;
  const isAvailable = property.roomTypesAvailable > 0;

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
          className="object-cover transition-transform duration-700 ease-in-out group-hover/card:scale-[1.02]"
        />
      </div>

      {/* CONTENT CONTAINER (THE OVERLAP) */}
      <div
        className={clsx(
          "w-full lg:w-6/12 flex flex-col justify-center p-4 py-6 sm:p-8 lg:p-14 border border-border/70 dark:border-white/[0.08] bg-secondary/90 dark:bg-card/95 backdrop-blur-xl shadow-2xl shadow-black/15 dark:shadow-black/50 z-10",
          // Mobile styling: Stack normally with a slight negative margin to pull it up over the image
          "rounded-b-2xl lg:rounded-2xl -mt-12 mx-4 lg:mt-0 lg:mx-0",
          // Desktop styling: Execute the horizontal overlap
          isEven ? "lg:-ml-20" : "lg:-mr-20",
        )}
      >
        {/* Title & Description */}
        <div className="mb-8">
          <h3 className="text-2xl sm:text-3xl lg:text-[2rem] leading-tight text-balance font-serif text-foreground mb-4">
            {property.name}
          </h3>
          <p className="text-muted-foreground leading-relaxed text-sm lg:text-base">
            {property.description}
          </p>
        </div>

        {/* Highlights */}
        {property.highlights.length > 0 && (
          <div className="mb-10">
            <p className="text-[11px] uppercase tracking-[0.18em] mb-3 text-muted-foreground font-semibold">
              Highlights
            </p>
            <p className="text-sm text-muted-foreground/90 leading-relaxed">
              {property.highlights.join(" · ")}
            </p>
          </div>
        )}

        {/* Footer: Price & CTA */}
        <div className="flex flex-col sm:flex-row gap-6 sm:items-end justify-between mt-auto">
          <div>
            <span className="block text-[11px] text-muted-foreground uppercase tracking-widest mb-1.5">
              Starting from
            </span>
            <span className="text-2xl font-serif text-foreground tabular-nums">
              {formatCurrency(property.startsFrom)}
            </span>
            <span className="text-sm text-muted-foreground"> / night</span>
            <span className="block text-[11px] text-muted-foreground mt-0.5">
              incl. breakfast
            </span>
          </div>

          <div className="flex flex-col items-start sm:items-end w-full sm:w-auto">
            {/* Scarcity helper text */}
            {isAvailable && (
              <span className="text-[10px] uppercase tracking-widest text-foreground/75 dark:text-white/75 font-medium pr-1 mb-2.5">
                {property.roomTypesAvailable}{" "}
                {property.roomTypesAvailable === 1 ? "Room" : "Rooms"} Available
              </span>
            )}

            {/* Action Button */}
            {isAvailable ? (
              <Button
                asChild
                variant="outline"
                className="group/cta h-12 px-8 rounded-lg w-full sm:w-auto transition-all duration-300 border border-foreground/25 bg-foreground/[0.02] text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary dark:border-white/25 dark:bg-white/[0.03] dark:text-foreground dark:hover:bg-primary dark:hover:text-primary-foreground dark:hover:border-primary group-hover/card:bg-primary group-hover/card:text-primary-foreground group-hover/card:border-primary"
              >
                <Link href={href}>
                  <span className="text-sm font-medium tracking-wide">
                    Select Stay
                  </span>
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    size={18}
                    color="currentColor"
                    strokeWidth={1.5}
                    className="ml-2 transition-transform duration-300 group-hover/card:translate-x-0.5 group-hover/cta:translate-x-0.5"
                  />
                </Link>
              </Button>
            ) : (
              <Button
                disabled
                variant="outline"
                className="h-12 px-8 rounded-lg w-full sm:w-auto border border-border bg-transparent text-muted-foreground"
              >
                <span className="text-sm font-medium tracking-wide">
                  Not Available
                </span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
