export function PropertyGridSkeleton() {
  return (
    <section className="pt-10 md:pt-16">
      <div className="grid">
        {[0, 1, 2].map((idx) => (
          <PropertyCardSkeleton key={idx} index={idx} />
        ))}
      </div>
    </section>
  );
}

function PropertyCardSkeleton({ index }: { index: number }) {
  const isEven = index % 2 === 0;

  return (
    <div
      className={`relative flex flex-col overflow-hidden shadow rounded-2xl ${
        isEven ? "lg:flex-row" : "lg:flex-row-reverse"
      } items-stretch gap-0 mb-10 animate-pulse`}
    >
      {/* IMAGE SKELETON */}
      <div className="w-full lg:w-1/2 relative overflow-hidden aspect-4/3 lg:aspect-auto min-h-75 lg:min-h-full bg-muted" />

      {/* CONTENT SKELETON */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center p-4 sm:p-6 lg:p-12 border border-border/40 dark:border-white/[0.08] bg-secondary dark:bg-card/90">
        {/* Title & Description Skeleton */}
        <div className="mb-8">
          <div className="h-9 lg:h-10 w-2/3 bg-muted-foreground/20 rounded-md mb-4" />
          <div className="space-y-2.5">
            <div className="h-4 w-full bg-muted-foreground/10 rounded" />
            <div className="h-4 w-11/12 bg-muted-foreground/10 rounded" />
            <div className="h-4 w-4/5 bg-muted-foreground/10 rounded" />
          </div>
        </div>

        {/* Highlights Skeleton */}
        <div className="mb-10">
          <div className="h-3 w-20 bg-muted-foreground/20 rounded mb-3" />
          <div className="h-4 w-4/5 bg-muted-foreground/10 rounded" />
        </div>

        {/* Footer: Price & CTA Skeleton */}
        <div className="flex flex-col sm:flex-row gap-4 sm:items-end justify-between mt-auto">
          <div>
            <div className="h-3 w-24 bg-muted-foreground/20 rounded mb-2" />
            <div className="h-8 w-32 bg-muted-foreground/20 rounded mb-1" />
            <div className="h-3 w-20 bg-muted-foreground/10 rounded" />
          </div>
          <div className="h-12 w-full sm:w-44 bg-muted-foreground/20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
