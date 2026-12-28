import { createClient } from "../_lib/supabase-server";
import UpdateUser from "../_components/account/update-user";
import UpdatePassword from "../_components/account/update-password";

export default async function AccountSettings() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user?.id)
    .single();

  const fullName = profile?.full_name || user?.user_metadata?.full_name || "";
  const email = user?.email || user?.user_metadata?.email || "";

  return (
    <div className="max-w-2xl space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Personal Details Card */}
      <section className="bg-white dark:bg-card/60 border border-border/70 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl dark:shadow-black/40">
        <h1 className="text-3xl font-serif font-medium tracking-wide mb-2 text-foreground">
          Personal Details.
        </h1>
        <p className="text-muted-foreground mb-8 text-sm tracking-wide">
          Update your information and manage your account profile.
        </p>

        <UpdateUser fullName={fullName} email={email} />
      </section>

      {/* Change Password Card */}
      <section className="bg-white dark:bg-card/60 border border-border/70 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl dark:shadow-black/40">
        <h2 className="text-2xl md:text-3xl font-serif font-medium tracking-wide mb-2 text-foreground">
          Change Password.
        </h2>
        <p className="text-muted-foreground mb-8 text-sm tracking-wide">
          Use a strong password with at least 8 characters.
        </p>

        <UpdatePassword />
      </section>
    </div>
  );
}
