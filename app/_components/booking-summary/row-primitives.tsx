import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/utils";
import React from "react";

export function SummaryRow({
  icon,
  label,
  value,
  labelClassName = "text-[11px]",
}: {
  icon: IconSvgElement;
  label: string;
  value: React.ReactNode;
  labelClassName?: string;
}) {
  return (
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-2.5 text-muted-foreground shrink-0">
        <HugeiconsIcon icon={icon} size={16} strokeWidth={1.5} />
        <span
          className={cn(
            labelClassName,
            "uppercase tracking-wider font-semibold",
          )}
        >
          {label}
        </span>
      </div>
      <div className="text-right">{value}</div>
    </div>
  );
}

export function PriceRow({
  label,
  value,
  isPlus = false,
  subtext,
  labelClassName = "text-sm font-medium",
}: {
  label: string;
  value: string;
  isPlus?: boolean;
  subtext?: string;
  labelClassName?: string;
}) {
  return (
    <div className="flex justify-between items-start text-foreground">
      <div className="flex flex-col">
        <span className={labelClassName}>{label}</span>
        {subtext && (
          <span className="text-[10px] uppercase tracking-widest mt-1 opacity-70 text-muted-foreground">
            {subtext}
          </span>
        )}
      </div>
      <span className="text-foreground font-medium text-sm tabular-nums">
        {isPlus ? "+ " : ""}
        {value}
      </span>
    </div>
  );
}
