import aboutUsArc from "@/public/about-us.png";
import aboutUsHero from "@/public/about-us-hero.png";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function About() {
  return (
    <div className="bg-background text-foreground font-sans">
      {/* Hero Section */}
      <section className="relative h-[75vh] flex items-center justify-center overflow-hidden">
        <Image
          src={aboutUsHero}
          alt="Mist rolling over Munnar tea estates"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />

        <div className="relative z-10 text-center space-y-6 px-4 mt-20 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/70">
            Our Story
          </p>
          <h1 className="text-5xl md:text-6xl lg:text-8xl font-serif text-white tracking-tight max-w-5xl mx-auto leading-[1.1] drop-shadow-lg">
            Our Deep Love for the Western Ghats.
          </h1>
        </div>
      </section>

      {/* Section 1: The Origin */}
      <section className="max-w-4xl mx-auto px-6 py-32 text-center space-y-8">
        <h2 className="text-3xl md:text-4xl font-serif text-foreground">
          Born from the Mist
        </h2>
        <p className="text-muted-foreground text-lg md:text-2xl font-light leading-relaxed max-w-3xl mx-auto">
          GreenMist was not built to overpower the landscape, but to blend with
          it. Nestled high in the tea estates of Munnar, it is a tribute to the
          silent, enduring beauty of the mountains.
        </p>
      </section>

      {/* Section 2: Architecture & Environment */}
      <section className="max-w-7xl mx-auto px-6 py-16 md:py-32">
        <div className="grid md:grid-cols-12 gap-12 md:gap-16 items-center">
          <div className="md:col-span-5 space-y-8 order-2 md:order-1">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
              The Design
            </p>
            <h2 className="text-4xl md:text-5xl font-serif text-foreground leading-tight">
              Architecture That Blends with Nature
            </h2>
            <div className="space-y-6">
              <p className="text-muted-foreground leading-relaxed text-lg font-light">
                We used local stone and wood to build spaces that feel like they
                belong on the mountain, honoring the traditional craftsmanship
                of Kerala.
              </p>
              <p className="text-muted-foreground leading-relaxed text-lg font-light">
                Huge, full-length windows act as living canvases, blurring the
                lines between your cozy room and the vast, drifting mist
                outside.
              </p>
            </div>
          </div>

          <div className="md:col-span-7 aspect-[4/3] bg-muted rounded-2xl overflow-hidden relative border border-border/50 order-1 md:order-2 shadow-2xl">
            <Image
              fill
              placeholder="blur"
              src={aboutUsArc}
              alt="GreenMist Architecture blending with nature"
              className="object-cover w-full h-full opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-700"
            />
          </div>
        </div>
      </section>

      {/* Section 3: OUR VALUES */}
      <section className="max-w-7xl mx-auto px-6 py-24 md:py-32 border-t border-border/40">
        <div className="text-center mb-24 space-y-4">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
            Our Philosophy
          </p>
          <h2 className="text-4xl md:text-5xl font-serif text-foreground">
            What we stand for
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-16 md:gap-12 lg:gap-16">
          <div className="space-y-4">
            <span className="font-serif text-6xl md:text-7xl block mb-6 text-foreground/10 select-none">
              01
            </span>
            <h3 className="text-2xl font-serif text-foreground">
              Ultimate Privacy
            </h3>
            <p className="text-muted-foreground leading-relaxed font-light text-lg">
              We limit our capacity intentionally. GreenMist is designed for
              those who seek the luxury of silence, privacy, and uninterrupted
              thought.
            </p>
          </div>

          <div className="space-y-4">
            <span className="font-serif text-6xl md:text-7xl block mb-6 text-foreground/10 select-none">
              02
            </span>
            <h3 className="text-2xl font-serif text-foreground">
              Heritage Preservation
            </h3>
            <p className="text-muted-foreground leading-relaxed font-light text-lg">
              We work alongside local tea planters and artisans, ensuring the
              rich cultural history of Munnar is woven into every aspect of the
              guest experience.
            </p>
          </div>

          <div className="space-y-4">
            <span className="font-serif text-6xl md:text-7xl block mb-6 text-foreground/10 select-none">
              03
            </span>
            <h3 className="text-2xl font-serif text-foreground">
              Sustainable Luxury
            </h3>
            <p className="text-muted-foreground leading-relaxed font-light text-lg">
              True comfort, with a low impact. We focus on sustainable
              practices, from zero-waste dining to purely organic room
              amenities.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Bottom CTA */}
      <section className="border-t border-border/40 py-32 text-center px-6">
        <h2 className="text-4xl md:text-5xl font-serif text-foreground mb-6">
          Experience the Retreat
        </h2>
        <p className="text-muted-foreground mb-12 max-w-md mx-auto font-light text-lg">
          Discover the sanctuaries we have prepared for you in the clouds.
        </p>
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
