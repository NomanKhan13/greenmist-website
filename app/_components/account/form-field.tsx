import React from "react";
import { cn } from "@/lib/utils";

export function FormField({
  name,
  type,
  label,
  defaultValue,
  value,
  onChange,
  readOnly,
  placeholder,
  hint,
  labelRight,
  inputRight,
}: {
  name: string;
  type: string;
  label: string;
  defaultValue?: string;
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  readOnly?: boolean;
  placeholder: string;
  hint?: string;
  labelRight?: React.ReactNode;
  inputRight?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label
          className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-semibold"
          htmlFor={name}
        >
          {label}
        </label>
        {labelRight}
      </div>
      <div className="relative">
        <input
          type={type}
          id={name}
          name={name}
          readOnly={readOnly}
          className={cn(
            "w-full h-12 rounded-md border px-4 text-sm text-foreground transition-all duration-200 placeholder:text-muted-foreground/70 focus:outline-none focus-visible:border-primary/60 focus-visible:ring-1 focus-visible:ring-primary/40",
            readOnly
              ? "bg-muted/40 dark:bg-white/[0.03] border-border/70 dark:border-white/10 text-muted-foreground cursor-not-allowed"
              : "bg-background/60 dark:bg-background/60 border-border dark:border-white/15",
            inputRight && "pr-11",
          )}
          placeholder={placeholder}
          defaultValue={value === undefined ? defaultValue : undefined}
          value={value}
          onChange={onChange}
        />
        {inputRight && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {inputRight}
          </div>
        )}
      </div>
      {hint && (
        <p className="text-[11px] text-muted-foreground/80">{hint}</p>
      )}
    </div>
  );
}
