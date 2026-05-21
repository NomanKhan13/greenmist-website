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
  const email = user?.user_metadata?.email;

  return (
    <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Personal Details Section */}
      <h3 className="text-3xl font-serif mb-2 text-foreground">
        Personal Details
      </h3>
      <p className="text-muted-foreground mb-10 text-sm tracking-wide">
        Update your information and secure your account.
      </p>

      <UpdateUser fullName={fullName} email={email} />

      {/* Password Section - Increased pt and mt for generous breathing room */}
      <div className="pt-12 mt-12 border-t border-border/30">
        <h4 className="text-2xl font-serif mb-8 text-foreground">
          Change Password
        </h4>
        <UpdatePassword />
      </div>
    </div>
  );
}
