import ProfileSidebar from "../_components/account/profile-sidebar";
import { LogoutButton } from "../_components/sign-out";

export default function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="w-full max-w-7xl mx-auto mt-24 lg:mt-32 pb-24 md:pb-28 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr] gap-8 lg:gap-16 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col md:sticky md:top-32">
          <ProfileSidebar />

          <div className="mt-8 pt-4 border-t border-border/60 dark:border-white/[0.08]">
            <LogoutButton />
          </div>
        </aside>

        {/* Main Content */}
        <main className="w-full min-h-[50vh]">
          {/* Mobile Sidebar */}
          <div className="md:hidden mb-10">
            <ProfileSidebar />
          </div>

          {children}

          {/* Mobile Logout */}
          <div className="md:hidden mt-12 pt-4 border-t border-border/60 dark:border-white/[0.08]">
            <LogoutButton />
          </div>
        </main>
      </div>
    </div>
  );
}
