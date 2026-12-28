import {
  Call02Icon,
  Copyright,
  InstagramIcon,
  Location01Icon,
  Mail01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { HOSPITALITY_CONTACT } from "@/app/_lib/constants";
import { getProperties } from "@/app/_lib/data-service";

const STATIC_FOOTER_SECTIONS = [
  {
    title: "EXPLORE",
    links: [
      { name: "Our Stays", href: "/stays" },
      { name: "The Estate", href: "/estate" },
      { name: "Experiences", href: "/experiences" },
    ],
    colSpan: "lg:col-span-2",
  },
  {
    title: "SUPPORT",
    links: [
      { name: "Contact Us", href: "/contact" },
      { name: "FAQ", href: "/faq" },
      { name: "Guest Portal", href: "/account" },
    ],
    colSpan: "lg:col-span-3",
  },
];

export default async function Footer() {
  const currentYear = new Date().getFullYear();
  let retreatLinks: { name: string; href: string }[] = [];
  try {
    const properties = await getProperties();
    retreatLinks = properties.map((property) => ({
      name: property.name,
      href: `/stays/${property.slug}`,
    }));
  } catch (error) {
    console.error("Footer failed to load properties:", error);
  }
  const FOOTER_SECTIONS = [
    {
      title: "RETREATS",
      links:
        retreatLinks.length > 0
          ? retreatLinks
          : [{ name: "All Retreats", href: "/stays" }],
      colSpan: "lg:col-span-3",
    },
    ...STATIC_FOOTER_SECTIONS,
  ];

  return (
    <footer className="border-t border-border/60 dark:border-white/10 shadow-inner bg-background pt-16 pb-8 md:pt-20 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4 space-y-5">
            <div>
              <span className="font-serif text-2xl font-medium tracking-wide text-foreground">
                GreenMist
              </span>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Your luxury escape in the misty hills of Munnar. Experience
                nature without compromising on elegance.
              </p>
            </div>

            <div className="space-y-2.5 text-sm text-muted-foreground">
              <div className="flex items-start gap-2.5">
                <HugeiconsIcon
                  icon={Location01Icon}
                  size={16}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-foreground/60"
                />
                <span>
                  {HOSPITALITY_CONTACT.location} ·{" "}
                  {HOSPITALITY_CONTACT.airportDistance}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <a
                  href={HOSPITALITY_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <HugeiconsIcon
                    icon={Call02Icon}
                    size={15}
                    strokeWidth={1.5}
                    className="shrink-0 text-foreground/60"
                  />
                  <span>{HOSPITALITY_CONTACT.phoneDisplay}</span>
                </a>
                <a
                  href={HOSPITALITY_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <HugeiconsIcon
                    icon={WhatsappIcon}
                    size={15}
                    strokeWidth={1.5}
                    className="shrink-0 text-foreground/60"
                  />
                  <span>WhatsApp</span>
                </a>
              </div>

              <div className="flex flex-col gap-2">
                <a
                  href={`mailto:${HOSPITALITY_CONTACT.email}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <HugeiconsIcon
                    icon={Mail01Icon}
                    size={15}
                    strokeWidth={1.5}
                    className="shrink-0 text-foreground/60"
                  />
                  <span>{HOSPITALITY_CONTACT.email}</span>
                </a>
                <a
                  href={HOSPITALITY_CONTACT.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <HugeiconsIcon
                    icon={InstagramIcon}
                    size={15}
                    strokeWidth={1.5}
                    className="shrink-0 text-foreground/60"
                  />
                  <span>{HOSPITALITY_CONTACT.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title} className={section.colSpan}>
              <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-foreground/90">
                {section.title}
              </h3>
              <ul className="mt-5 space-y-3.5">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between border-t border-border/50 dark:border-white/10 pt-8 sm:flex-row">
          <p className="text-xs text-muted-foreground flex items-center gap-2">
            <HugeiconsIcon icon={Copyright} strokeWidth={1.5} size={14} />
            <span>{currentYear} GreenMist Retreats. All rights reserved.</span>
          </p>

          <div className="mt-4 flex space-x-6 sm:mt-0 text-xs text-muted-foreground">
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
