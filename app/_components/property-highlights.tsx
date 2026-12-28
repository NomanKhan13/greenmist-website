import Image from "next/image";
import Link from "next/link";
import { getProperties } from "../_lib/data-service";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight02Icon,
  CalendarCheckIn01Icon,
  Coffee01Icon,
  Shield01Icon,
} from "@hugeicons/core-free-icons";
import LandingSectionHeader from "./landing-section-header";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/app/_utils/format";
import clsx from "clsx";

const SUPABASE_BASE_IMG_URL = process.env.NEXT_PUBLIC_SUPABASE_BASE_IMG_URL;

// const DIRECT_PERKS = [
//   {
//     label: "Best Rate Guaranteed",
//     icon: Shield01Icon,
//   },
//   {
//     label: "Complimentary Breakfast",
//     icon: Coffee01Icon,
//   },
//   {
//     label: "Flexible Cancellation",
//     icon: CalendarCheckIn01Icon,
//   },
// ];

export default async function PropertyHighlights() {
  const stays = await getProperties();

  return (
    <section className="py-24 md:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingSectionHeader
          eyebrow="Our Retreats"
          title="Our Three Unique Stays."
          description="Each retreat is uniquely designed to blend seamlessly with nature. Discover your perfect high-altitude escape to Munnar."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8 xl:gap-10 items-stretch">
          {stays.map((stay) => {
            const tags: string[] = Array.isArray(stay.highlights)
              ? stay.highlights.slice(0, 2)
              : [];
            const isHillWatermarkAsset = stay.thumbnail === "gm-hill-webp.webp";

            return (
              <Link
                key={stay.id}
                href={`/stays/${stay.slug}`}
                className="group flex flex-col h-full rounded-2xl p-2.5 -m-2.5 transition-colors duration-300 hover:bg-foreground/[0.025] dark:hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 dark:focus-visible:ring-white/30"
              >
                <article className="flex flex-col h-full">
                  <div className="relative w-full aspect-video lg:aspect-4/5 mb-5 overflow-hidden rounded-xl bg-muted">
                    <Image
                      src={`${SUPABASE_BASE_IMG_URL}${stay.thumbnail}`}
                      alt={`View of ${stay.name}`}
                      fill
                      quality={75}
                      className={clsx(
                        "object-cover transition-transform duration-700 ease-in-out saturate-[0.9] contrast-[1.03] brightness-[0.95]",
                        isHillWatermarkAsset
                          ? // TODO: Replace gm-hill-webp.webp source image — bottom-right AI sparkle watermark temporarily cropped via scale/object-position.
                            "object-[85%_0%] scale-[1.20] lg:scale-[1.12] origin-top-left group-hover:scale-[1.25] lg:group-hover:scale-[1.17]"
                          : "object-center group-hover:scale-105",
                      )}
                      sizes="(max-width: 1024px) 100vw, 33vw"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-black/5" />
                  </div>

                  <div className="flex flex-col grow">
                    {tags.length > 0 && (
                      <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-2">
                        {tags.join(" · ")}
                      </p>
                    )}

                    <h3 className="font-serif text-2xl font-medium mb-2 text-foreground">
                      {stay.name}
                    </h3>

                    <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                      {stay.description}
                    </p>

                    <div className="flex items-end justify-between gap-4 pt-2 mt-auto">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
                          Starting from
                        </span>
                        <span className="font-serif text-2xl text-foreground tabular-nums">
                          {formatCurrency(stay.startsFrom)}{" "}
                          <span className="text-sm text-muted-foreground font-sans font-normal">
                            / night
                          </span>
                        </span>
                        <span className="text-[11px] text-muted-foreground block mt-0.5">
                          incl. breakfast
                        </span>
                      </div>

                      <span className="inline-flex items-center text-[11px] uppercase tracking-[0.18em] font-semibold text-foreground/70 group-hover:text-foreground transition-colors whitespace-nowrap pb-1">
                        View Details
                        <HugeiconsIcon
                          icon={ArrowRight02Icon}
                          strokeWidth={1.5}
                          color="currentColor"
                          className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-center gap-6">
          <Button
            variant="outline"
            className="rounded-lg h-12 px-8 text-sm font-medium tracking-wide border-foreground/25 text-foreground hover:bg-foreground/5 dark:border-white/30 dark:text-white dark:hover:bg-white/10 transition-colors"
            asChild
          >
            <Link href="/stays">Compare All Retreats</Link>
          </Button>

          {/* <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {DIRECT_PERKS.map((perk) => (
              <div
                key={perk.label}
                className="inline-flex items-center gap-2 text-xs text-foreground/70 dark:text-white/70 tracking-wide"
              >
                <HugeiconsIcon
                  icon={perk.icon}
                  size={15}
                  strokeWidth={1.4}
                  color="currentColor"
                  className="text-foreground/70 dark:text-white/70 shrink-0"
                />
                <span>{perk.label}</span>
              </div>
            ))}
          </div> */}
        </div>
      </div>
    </section>
  );
}
