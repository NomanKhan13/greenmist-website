"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ProfileSidebar() {
  const pathname = usePathname();

  const tabs = [
    { href: "/account", label: "Profile Information" },
    { href: "/account/reservations", label: "My Reservations" },
  ];

  return (
    <div className="flex flex-col w-full text-sidebar-foreground">
      <h2 className="text-[11px] font-semibold text-sidebar-foreground/60 uppercase tracking-[0.18em] mb-4 px-3">
        Account Settings
      </h2>

      <nav className="flex flex-row p-1 md:flex-col gap-1 overflow-x-auto no-scrollbar items-center md:items-start">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`w-full text-center md:text-left px-3 py-2.5 rounded-lg text-sm transition-colors duration-200 ${
                isActive
                  ? "bg-foreground/10 dark:bg-white/[0.08] text-foreground font-medium"
                  : "text-muted-foreground hover:bg-foreground/[0.04] dark:hover:bg-white/[0.04] hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
