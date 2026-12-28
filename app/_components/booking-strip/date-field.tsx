import { Label } from "@/components/ui/label";
type BookingFieldProps = {
  label: string;
  tagFor: string;
  icon: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
};

export function DateField({
  label,
  icon,
  tagFor,
  meta,
  children,
}: BookingFieldProps) {
  return (
    <div
      className="flex-1 p-5 lg:p-6 border-b lg:border-b-0 lg:border-r border-muted-foreground/20 dark:border-border/60
"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor={tagFor}
            className="text-xs uppercase tracking-wider text-secondary-foreground/75 dark:text-muted-foreground font-medium flex items-center gap-2"
          >
            {icon}
            {label}
          </Label>
          {meta}
        </div>
        {children}
      </div>
    </div>
  );
}
