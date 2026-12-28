import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight02Icon,
  Car01Icon,
  Leaf01Icon,
  Restaurant01Icon,
  SunriseIcon,
} from "@hugeicons/core-free-icons";

const EXPERIENCES = [
  {
    title: "Guided Tea-Estate Walks",
    description:
      "Morning strolls with local planters and fresh single-estate tastings.",
    icon: Leaf01Icon,
  },
  {
    title: "Farm-to-Table Dining",
    description:
      "Seasonal Kerala menus served privately against the valley mist.",
    icon: Restaurant01Icon,
  },
  {
    title: "Private Transfers",
    description:
      "Door-to-door chauffeur pickups from Kochi Airport and nearby hubs.",
    icon: Car01Icon,
  },
  {
    title: "Curated Valley Treks",
    description:
      "Quiet ridge trails, hidden waterfalls, and sunrise vantage points.",
    icon: SunriseIcon,
  },
];

export default function ExperiencePerksBand() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-border/60 dark:border-white/[0.06] py-20 md:py-28">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
                The GreenMist Experience
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-medium tracking-wide leading-[1.12] text-foreground">
                Curated Moments Beyond the Suite.
              </h2>
            </div>

            <Link
              href="/experiences"
              className="group inline-flex items-center text-[11px] uppercase tracking-[0.18em] font-semibold text-foreground/75 hover:text-foreground transition-colors whitespace-nowrap"
            >
              All Experiences
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                strokeWidth={1.5}
                color="currentColor"
                className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {EXPERIENCES.map((item) => (
              <div key={item.title} className="flex flex-col gap-3">
                <HugeiconsIcon
                  icon={item.icon}
                  size={20}
                  strokeWidth={1.4}
                  color="currentColor"
                  className="text-foreground/65"
                />
                <h3 className="font-serif text-lg font-medium text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
