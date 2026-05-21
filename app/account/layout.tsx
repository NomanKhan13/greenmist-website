import ProfileSidebar from "../_components/account/profile-sidebar";
import { LogoutButton } from "../_components/sign-out";

export default function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="w-full max-w-7xl mx-auto mt-24 lg:mt-32 px-4 sm:px-6 lg:px-8 mb-24">
      {/* TIGHTENED GAP: gap-8 lg:gap-16 to bring the sidebar closer to the content */}
      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr] gap-8 lg:gap-16 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col md:sticky md:top-32">
          <ProfileSidebar />

          <div className="mt-10 pt-6 border-t border-border/10">
            <div className="opacity-70 hover:opacity-100 transition-opacity">
              <LogoutButton />
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="w-full min-h-[50vh]">
          {/* Mobile Sidebar */}
          <div className="md:hidden mb-12">
            <ProfileSidebar />
          </div>

          {children}

          {/* Mobile Logout */}
          <div className="md:hidden mt-12 pt-8 border-t border-border/10">
            <LogoutButton />
          </div>
        </main>
      </div>
    </div>
  );
}
