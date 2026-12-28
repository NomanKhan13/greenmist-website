import clsx from "clsx";

export default function StepCounter({
  step,
  label,
  fullWidth = false,
}: {
  step: number;
  label: string;
  fullWidth?: boolean;
}) {
  const progressValue = Math.min(100, Math.max(0, Math.round((step / 2) * 100)));

  return (
    <div
      className={clsx(
        "mt-6 mb-4",
        fullWidth ? "w-full" : "max-w-4xl mx-auto",
      )}
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
        <span>Step {step} of 2</span>
        <span>{label}</span>
      </div>

      <div
        role="progressbar"
        aria-label={`Booking progress: Step ${step} of 2, ${label}`}
        aria-valuenow={progressValue}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-0.5 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden"
      >
        <div
          className={clsx(
            "h-full bg-primary rounded-full transition-all",
            step === 1 ? "w-1/2" : "w-full",
          )}
        />
      </div>
    </div>
  );
}
