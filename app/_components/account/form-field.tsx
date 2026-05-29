import React from "react";

export function FormField({
  name,
  type,
  label,
  defaultValue,
  placeholder,
}: {
  name: string;
  type: string;
  label: string;
  defaultValue?: string;
  placeholder: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/80 font-semibold"
        htmlFor={name}
      >
        {label}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        className="w-full bg-transparent border border-muted-foreground/20 dark:border-border/60 rounded-md px-4 h-12 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-300 placeholder:text-muted-foreground/30"
        placeholder={placeholder}
        defaultValue={defaultValue}
      />
    </div>
  );
}
