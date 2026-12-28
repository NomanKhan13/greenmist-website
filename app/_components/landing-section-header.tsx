import type { ReactNode } from "react";

export default function LandingSectionHeader({
  eyebrow,
  title,
  description,
  aside,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  aside?: ReactNode;
}) {
  const headingContent = (
    <div className="max-w-2xl">
      {eyebrow && (
        <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-3">
          {eyebrow}
        </p>
      )}
      <h2 className="font-serif text-3xl md:text-5xl font-medium tracking-wide leading-[1.12] mb-6">
        {title}
      </h2>
      <p className="text-lg text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );

  if (aside) {
    return (
      <div className="mb-14 md:mb-18 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        {headingContent}
        <div className="shrink-0">{aside}</div>
      </div>
    );
  }

  return <div className="mb-16 md:mb-20">{headingContent}</div>;
}
