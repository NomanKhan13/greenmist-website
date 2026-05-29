import teaWalk from "@/public/tea-walk.png";
import privateDining from "@/public/private-dining.png";
import valleyTrek from "@/public/valley-trek.png";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function Experiences() {
  const experiences = [
    {
      id: 1,
      title: "Forest Trails",
      description:
        "Wake up to fresh mountain air and walk alongside our local guides through generations-old tea plantations. Learn the craft of tea plucking and end your morning with a fresh-brewed cup of tea as the mist lifts over the valley.",
      tags: ["Guided Tour", "Nature Photography", "Heritage"],
      image: teaWalk,
      reverse: false,
    },
    {
      id: 2,
      title: "Dine in Nature",
      description:
        "A unique dining experience set against the backdrop of the Western Ghats. Enjoy a customized menu of Kerala’s finest breathtaking flavors, served in total privacy as the sun sets over the hills.",
      tags: ["Culinary", "Couples", "Absolute Seclusion"],
      image: privateDining,
      reverse: true,
    },
    {
      id: 3,
      title: "Adventure Beyond Munnar",
      description:
        "For those who seek elevation and perspective. Hike on untouched trails, discover hidden waterfalls, and experience the raw beauty of Munnar's deeper valleys.",
      tags: ["Adventure", "Deep Silence", "Lush Greenery"],
      image: valleyTrek,
      reverse: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Hero Section */}
      <section className="relative h-[65vh] flex items-center justify-center overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 bg-[url('/images/experiences-hero.jpg')] bg-cover bg-center opacity-40 mix-blend-luminosity"></div>
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent"></div>

        <div className="relative z-10 text-center space-y-6 px-4 mt-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
            Curated Moments
          </p>
          <h1 className="text-5xl md:text-6xl lg:text-8xl font-serif text-foreground tracking-tight">
            The Magic of Munnar.
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg md:text-xl font-light">
            Discover experiences crafted to reconnect you with nature, culture,
            and yourself.
          </p>
        </div>
      </section>

      {/* Experience List */}
      <section className="max-w-7xl mx-auto px-6 py-24 md:py-32 space-y-32 md:space-y-40">
        {experiences.map((exp) => (
          <div
            key={exp.id}
            className={`flex flex-col gap-12 md:gap-20 items-center ${exp.reverse ? "md:flex-row-reverse" : "md:flex-row"}`}
          >
            {/* Image Side */}
            <div className="w-full md:w-1/2 aspect-[4/3] bg-muted rounded-2xl overflow-hidden relative border border-border/50 shadow-xl">
              <Image
                fill
                placeholder="blur"
                src={exp.image}
                alt={exp.title}
                className="object-cover w-full h-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-700"
              />
            </div>

            {/* Content Side */}
            <div className="w-full md:w-1/2 space-y-6 md:px-8">
              {/* Refined Tags matching the property cards */}
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {exp.tags.map((tag, index) => (
                  <div key={tag} className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
                      {tag}
                    </span>
                    {index < exp.tags.length - 1 && (
                      <span className="text-muted-foreground/30 text-[10px]">
                        •
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <h2 className="text-4xl md:text-5xl font-serif text-foreground leading-tight">
                {exp.title}
              </h2>
              <p className="text-muted-foreground leading-relaxed text-lg font-light">
                {exp.description}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* CTA Footer */}
      <section className="border-t border-border/40 py-32 text-center px-6">
        <h2 className="text-4xl md:text-5xl font-serif text-foreground mb-12">
          Ready for retreat?
        </h2>
        <Link
          href="/stays"
          className="inline-flex items-center justify-center h-12 px-8 rounded-lg shadow-lg transition-all bg-foreground text-background hover:bg-primary hover:text-primary-foreground group"
        >
          <span className="font-medium tracking-wide text-sm">
            Explore Our Retreats
          </span>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={18}
            strokeWidth={2}
            className="ml-3 transition-transform group-hover:translate-x-1"
          />
        </Link>
      </section>
    </div>
  );
}
