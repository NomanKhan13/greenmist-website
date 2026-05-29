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
      {/* Header using sidebar-foreground with opacity for subtlety */}
      <h2 className="text-[11px] font-semibold text-sidebar-foreground/60 uppercase tracking-widest mb-4 px-3">
        Account Settings
      </h2>

      <nav className="flex flex-row p-1 md:flex-col gap-1 overflow-x-auto no-scrollbar items-center md:items-start">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`w-full text-center md:text-left px-3 py-2.5 rounded-lg text-sm transition-colors duration-200 ${
                isActive
                  ? "bg-foreground/10 dark:bg-sidebar-accent text-sidebar-accent-foreground font-medium" // Active state uses exact theme accents
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground" // Hover states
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
