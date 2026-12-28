"use client"; // Must be a client component for scroll state

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Mountain, User02Icon } from "@hugeicons/core-free-icons";
import { MobileMenu } from "./mobile-menu";
import clsx from "clsx";
import { usePathname } from "next/navigation";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const isTargetPathname =
    pathname === "/" || pathname.startsWith("/stays/");

  const makeBgTransparent = isTargetPathname && !isScrolled;
  const useDarkSurface = isTargetPathname;
  const isRouteActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const isAccountActive =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/account" ||
    pathname.startsWith("/account/");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={clsx(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        makeBgTransparent
          ? "bg-[linear-gradient(to_bottom,rgba(0,0,0,0.65),transparent)] border-transparent text-white"
          : isTargetPathname
            ? "backdrop-blur-md bg-black/50 text-white supports-[backdrop-filter]:bg-black/50"
            : "backdrop-blur-md bg-background/80 text-foreground supports-[backdrop-filter]:bg-background/70",
      )}
    >
      <div className="max-w-7xl w-full mx-auto px-6 h-16 flex justify-between items-center">
        <Logo useDarkSurface={useDarkSurface} />

        <nav className="hidden md:flex items-center gap-10">
          <NavLink
            href="/stays"
            useDarkSurface={useDarkSurface}
            isActive={isRouteActive("/stays")}
          >
            Stays
          </NavLink>
          <NavLink
            href="/estate"
            useDarkSurface={useDarkSurface}
            isActive={isRouteActive("/estate")}
          >
            The Estate
          </NavLink>
          <NavLink
            href="/experiences"
            useDarkSurface={useDarkSurface}
            isActive={isRouteActive("/experiences")}
          >
            Experiences
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {isTargetPathname && isScrolled && (
            <Button
              size="sm"
              className="hidden sm:inline-flex cursor-pointer bg-forest text-forest-foreground hover:bg-forest-hover border border-white/10 shadow-sm transition-colors animate-in fade-in duration-200"
              asChild
            >
              <Link href="/stays">Book a Stay</Link>
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            className={clsx(
              "hidden sm:flex cursor-pointer transition-colors",
              useDarkSurface
                ? isAccountActive
                  ? "border-white/40 bg-white/15 text-white hover:bg-white/20 hover:text-white"
                  : "border-white/30 bg-black/25 text-white hover:bg-white/15 hover:text-white dark:bg-black/25 dark:border-white/30 dark:hover:bg-white/15"
                : isAccountActive &&
                    "border-foreground/30 bg-foreground/[0.06] text-foreground dark:border-white/30 dark:bg-white/[0.06] dark:text-foreground",
            )}
            asChild
          >
            <Link
              href="/account"
              aria-current={isAccountActive ? "page" : undefined}
            >
              <HugeiconsIcon
                icon={User02Icon}
                size={16}
                color="currentColor"
                strokeWidth={1.5}
              />
              <span>Account</span>
            </Link>
          </Button>

          <div className="block md:hidden">
            <MobileMenu useDarkSurface={useDarkSurface} />
          </div>
        </div>
      </div>
    </header>
  );
}

export function NavLink({
  href,
  children,
  useDarkSurface,
  isActive,
}: {
  href: string;
  children: React.ReactNode;
  useDarkSurface: boolean;
  isActive: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={clsx(
        "text-xs uppercase tracking-widest font-medium transition-colors relative group",
        useDarkSurface
          ? isActive
            ? "text-white"
            : "text-white/65 hover:text-white"
          : isActive
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
      <span
        className={clsx(
          "absolute -bottom-1 left-0 h-px transition-all",
          isActive
            ? "w-full opacity-80"
            : "w-0 opacity-70 group-hover:w-full",
          useDarkSurface ? "bg-white" : "bg-foreground",
        )}
      />
    </Link>
  );
}

export function Logo({ useDarkSurface = false }: { useDarkSurface?: boolean }) {
  return (
    <Link
      href="/"
      className="group flex items-center gap-3 shrink-0 opacity-95 hover:opacity-100 transition-all"
    >
      <HugeiconsIcon
        icon={Mountain}
        size={24}
        color="currentColor"
        strokeWidth={1.5}
        className={clsx(
          "transition-transform ease-out group-hover:scale-110",
          useDarkSurface ? "text-emerald-300/90" : "text-primary",
        )}
      />

      <span
        className={clsx(
          "font-serif text-2xl tracking-wide font-medium",
          useDarkSurface ? "text-white" : "text-foreground",
        )}
      >
        GreenMist
      </span>
    </Link>
  );
}
