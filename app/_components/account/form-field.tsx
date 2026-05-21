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
        className="w-full bg-transparent border border-border/50 rounded-lg px-4 py-3.5 text-sm text-foreground focus:outline-none focus:border-foreground/50 focus:ring-1 focus:ring-foreground/50 transition-all duration-300 placeholder:text-muted-foreground/30"
        placeholder={placeholder}
        defaultValue={defaultValue}
      />
    </div>
  );
}
