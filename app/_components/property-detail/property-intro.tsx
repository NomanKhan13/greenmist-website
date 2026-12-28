import { Separator } from "@/components/ui/separator";

export default function PropertyIntro({
  description,
  highlights,
}: {
  description: string;
  highlights?: string[];
}) {
  return (
    <div className="flex flex-col lg:flex-row gap-8 lg:gap-24 items-start">
      <div className="lg:w-1/3 shrink-0">
        <h2 className="text-3xl md:text-4xl font-serif text-foreground leading-tight">
          Where Luxury <br />
          <span className="text-muted-foreground italic font-light">
            Meets The Mist
          </span>
        </h2>
        <Separator className="mt-6 h-px w-12 bg-border dark:bg-white/20" />
      </div>

      <div className="lg:w-2/3 space-y-6">
        <p className="text-base md:text-lg text-muted-foreground leading-loose font-light">
          {description}
        </p>

        {highlights && highlights.length > 0 && (
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-muted-foreground mb-2.5">
              Highlights
            </p>
            <p className="text-sm text-foreground/80 leading-relaxed">
              {highlights.join(" · ")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
