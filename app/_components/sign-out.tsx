import { Button } from "@/components/ui/button";
import { Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { handleLogout } from "../_lib/auth";

export function LogoutButton() {
  return (
    <form action={handleLogout}>
      <Button
        type="submit"
        variant="ghost"
        className="cursor-pointer w-full rounded-lg px-3 py-2.5 justify-start bg-destructive/10 sm:bg-transparent text-destructive sm:text-inherit hover:bg-destructive/10 hover:text-destructive transition-colors duration-200"
      >
        <HugeiconsIcon icon={Logout01Icon} size={12} />
        <span>Log out</span>
      </Button>
    </form>
  );
}
