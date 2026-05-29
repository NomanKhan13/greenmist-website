import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function PropertyHighlights({
  highlights,
}: {
  highlights: string[];
}) {
  return (
    <div className="py-16 border-t border-border/60">
      <div className="text-center mb-16">
        <span className="block text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase mb-3">
          The Experience
        </span>
        <h3 className="text-3xl md:text-4xl font-serif text-foreground">
          Property Highlights
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-8 gap-x-12 max-w-5xl mx-auto">
        {highlights.map((feature, index) => (
          <div key={index} className="flex items-start gap-4 group">
            <div className="shrink-0 mt-0.5">
              <HugeiconsIcon
                icon={Tick02Icon}
                size={20}
                strokeWidth={1.5}
                className="text-muted-foreground group-hover:text-primary transition-colors"
              />
            </div>
            <span className="text-base text-foreground/80 font-light leading-snug group-hover:text-foreground transition-colors">
              {feature}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
