import { Button } from "@/components/ui/button";
import { Loading02Icon, Search } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export function PrimaryButton({
  isDisabled,
  clickFn,
  isPending,
}: {
  isDisabled: boolean;
  clickFn: () => void;
  isPending: boolean;
}) {
  return (
    <Button
      className="w-full lg:w-48 h-full p-4 lg:py-0 rounded-lg text-sm tracking-wide font-medium gap-2 transition-all brightness-90 cursor-pointer disabled:opacity-50"
      size="lg"
      disabled={isDisabled}
      onClick={clickFn}
    >
      {isPending ? (
        <HugeiconsIcon
          icon={Loading02Icon}
          size={20}
          color="currentColor"
          strokeWidth={2}
          className="animate-spin"
        />
      ) : (
        <HugeiconsIcon
          icon={Search}
          size={20}
          color="currentColor"
          strokeWidth={2}
        />
      )}

      {isPending ? "Searching..." : "Search Stays"}
    </Button>
  );
}
