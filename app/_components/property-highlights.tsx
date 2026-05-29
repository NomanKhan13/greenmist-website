import Image from "next/image";
import Link from "next/link";
import { getProperties } from "../_lib/data-service";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import LandingSectionHeader from "./landing-section-header";
import { Button } from "@/components/ui/button";
import clsx from "clsx";

const SUPABASE_BASE_IMG_URL = process.env.NEXT_PUBLIC_SUPABASE_BASE_IMG_URL;

export function formatter(price: number) {
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(price);
  return formatted;
}

export default async function PropertyHighlights() {
  const stays = await getProperties();

  return (
    <section className="py-24 md:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingSectionHeader
          title="Our Three Unique Stays."
          description="Each retreat is uniquely designed to blend seamlessly with nature. Discover your perfect high-altitude escape to Munnar."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-16">
          {stays.map((stay) => (
            <article
              key={stay.id}
              className="group flex flex-col cursor-pointer"
            >
              <div className="relative w-full aspect-video lg:aspect-4/5 mb-4 sm:mb-6 overflow-hidden rounded-2xl bg-muted">
                <Image
                  src={`${SUPABASE_BASE_IMG_URL}${stay.thumbnail}`}
                  alt={`View of ${stay.name}`}
                  fill
                  quality={75}
                  className={clsx(
                    "object-cover transition-transform duration-700 ease-in-out group-hover:scale-105",
                    stay.thumbnail === "gm-hill-webp.webp"
                      ? "object-right"
                      : "object-left",
                  )}
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>

              <h3 className="font-serif text-2xl font-medium mb-2 sm:mb-3">
                {stay.name}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4 sm:mb-6 grow">
                {stay.description}
              </p>

              <div className="flex items-center justify-between border-t border-border dark:border-border/60 pt-3 sm:pt-4 mt-auto">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">
                    Starting from
                  </span>
                  <span className="font-serif text-2xl">
                    {formatter(stay.startsFrom)}{" "}
                    <span className="text-sm text-muted-foreground font-sans font-normal">
                      / night
                    </span>
                  </span>
                </div>

                {/* REFINED EXPLORE LINK */}
                <Link
                  href={`/stays/${stay.slug}`}
                  className="group/link inline-flex items-center text-[11px] uppercase tracking-[0.2em] font-semibold text-foreground hover:text-muted-foreground transition-colors"
                >
                  Explore
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    strokeWidth={1.5}
                    color="currentColor"
                    className="ml-2 h-4 w-4 transition-transform group-hover/link:translate-x-1"
                  />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="flex justify-center border-t border-border dark:border-border/60 pt-8 sm:pt-12">
          <Button
            variant="secondary"
            className="rounded-lg bg-foreground/20 dark:text-secondary-foreground dark:bg-secondary h-12 px-8 text-sm font-medium tracking-wide hover:brightness-90"
            asChild
          >
            <Link href="/stays">Compare All Retreats</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
