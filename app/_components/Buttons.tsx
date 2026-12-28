import { Button } from "@/components/ui/button";
import { ArrowRight02Icon, Loading02Icon } from "@hugeicons/core-free-icons";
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
      className="group w-full lg:w-auto lg:px-6 shrink-0 h-full min-h-12 py-3 lg:py-0 rounded-xl text-sm tracking-wide font-semibold gap-2 whitespace-nowrap transition-all bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] shadow-sm cursor-pointer disabled:opacity-50"
      size="lg"
      disabled={isDisabled || isPending}
      aria-busy={isPending}
      onClick={clickFn}
    >
      {isPending ? (
        <>
          <HugeiconsIcon
            icon={Loading02Icon}
            size={16}
            color="currentColor"
            strokeWidth={2}
            className="animate-spin"
          />
          <span>Checking...</span>
        </>
      ) : (
        <>
          <span>Check Availability</span>
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={16}
            color="currentColor"
            strokeWidth={2}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </>
      )}
    </Button>
  );
}
