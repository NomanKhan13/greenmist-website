import { Star } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import LandingSectionHeader from "./landing-section-header";

const TESTIMONIALS = [
  {
    id: "t1",
    author: "Arjun & Priya D.",
    location: "Mumbai",
    property: "Tea Garden Retreat",
    text: "We came for our anniversary and hardly left the veranda. Waking up to mist drifting over the tea slopes with breakfast delivered quietly felt completely unhurried.",
  },
  {
    id: "t2",
    author: "Rahul S.",
    location: "Ahmedabad",
    property: "Valley Retreat",
    text: "Traveling with friends usually means choosing between space and serenity, yet here we had both. Long evenings by the firepit and effortless hosting made the trip unforgettable.",
  },
  {
    id: "t3",
    author: "Sarah J.",
    location: "London, UK",
    property: "Hill Retreat",
    text: "As an architect traveling solo, I loved how the stone and glass frame the ridge instead of competing with it. Deep quiet, warm staff, and remarkable mountain light.",
  },
];

export default function SocialProof() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-border/60 dark:border-white/[0.06] py-24 md:py-32">
          <LandingSectionHeader
            eyebrow="Guest Stories"
            title="What Our Guests Say."
            description="Don't just take our word for it. Discover how travelers from around the world experienced the serenity of GreenMist."
            aside={
              <div className="inline-flex items-center gap-2 text-sm pb-1">
                <HugeiconsIcon
                  icon={Star}
                  strokeWidth={1.5}
                  className="h-4 w-4 fill-yellow-600/80 text-yellow-600/80 dark:fill-[#D4AF37]/80 dark:text-[#D4AF37]/80"
                />
                <span className="font-medium text-foreground tabular-nums">
                  4.9
                </span>
                <span className="text-muted-foreground">
                  from 180+ verified stays
                </span>
              </div>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y divide-border/60 dark:divide-white/10 lg:divide-y-0 lg:divide-x">
            {TESTIMONIALS.map((testimonial) => (
              <article
                key={testimonial.id}
                className="flex flex-col py-8 first:pt-0 last:pb-0 lg:py-0 lg:px-10 lg:first:pl-0 lg:last:pr-0"
              >
                <FiveStars />

                <blockquote className="grow mb-8">
                  <p className="text-foreground/90 leading-relaxed text-lg font-light">
                    &quot;{testimonial.text}&quot;
                  </p>
                </blockquote>

                <div className="mt-auto pt-5 border-t border-border/50 dark:border-white/[0.08]">
                  <div className="font-medium tracking-wide">
                    {testimonial.author}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{testimonial.location}</span>
                    <span className="text-foreground/50 text-[10px]">•</span>
                    <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
                      Stayed at {testimonial.property}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FiveStars() {
  return (
    <div className="flex gap-1 mb-6">
      {[...Array(5)].map((_, i) => (
        <HugeiconsIcon
          key={i}
          icon={Star}
          strokeWidth={1.5}
          className="h-4 w-4 fill-yellow-600/70 text-yellow-600/70 dark:fill-[#D4AF37]/60 dark:text-[#D4AF37]/60"
        />
      ))}
    </div>
  );
}
