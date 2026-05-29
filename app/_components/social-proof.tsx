import { Star } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import LandingSectionHeader from "./landing-section-header";

const TESTIMONIALS = [
  {
    id: "t1",
    author: "Arjun & Priya D.",
    location: "Mumbai",
    property: "Tea Garden Retreat", // Removed "Stayed at" from the data since it looks cleaner as pure data
    text: "Planning a perfect group trip for five friends is tough, but GreenMist made it effortless. The common areas were perfect, and the rooms gave us all the privacy we needed. A truly seamless experience!",
  },
  {
    id: "t2",
    author: "Rahul S.",
    location: "Ahmedabad",
    property: "Valley Retreat",
    text: "Organizing a seamless getaway for our group of five friends usually means compromising somewhere, but GreenMist was flawless. We had the perfect balance of communal lounge space and absolute privacy.",
  },
  {
    id: "t3",
    author: "Sarah J.",
    location: "London, UK",
    property: "Hill Retreat",
    text: "I've stayed in luxury properties across the globe, and this stands in a league of its own. The architecture doesn't fight the raw landscape; it frames it perfectly. An unforgettable mountain climate experience.",
  },
];

export default function SocialProof() {
  return (
    <section className="py-24 md:py-32 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingSectionHeader
          title="What Our Guests Say."
          description="Don't just take our word for it. Discover how travelers from around the world experienced the serenity of GreenMist."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-12">
          {TESTIMONIALS.map((testimonial) => (
            <article
              key={testimonial.id}
              className="flex flex-col rounded-2xl bg-transparent p-6 sm:p-8 md:p-10 border border-border dark:border-border/60"
            >
              <FiveStars />

              <blockquote className="grow mb-8">
                <p className="text-foreground/90 leading-relaxed text-lg font-light">
                  &quot;{testimonial.text}&quot;
                </p>
              </blockquote>

              <div className="mt-auto pt-6 border-t border-border/70 dark:border-border/50">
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
          // Changed from neon primary to a soft, luxury gold
          className="h-4 w-4 fill-yellow-600/70 text-yellow-600/70 dark:fill-[#D4AF37]/60 dark:text-[#D4AF37]/60"
        />
      ))}
    </div>
  );
}
