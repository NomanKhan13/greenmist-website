export function PropertyGridSkeleton() {
  return (
    <section className="pt-10 md:pt-16">
      <div className="grid">
        {/* Render 3 placeholder cards, passing the index to maintain alternating layout */}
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
      {/* Min-height ensures the flex item doesn't collapse on large screens before content loads */}
      <div className="w-full lg:w-1/2 relative overflow-hidden aspect-4/3 lg:aspect-auto min-h-75 lg:min-h-full bg-muted"></div>

      {/* CONTENT SKELETON */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center p-4 sm:p-6 lg:p-12 border-border/40 bg-secondary dark:bg-card/90">
        {/* Title & Description Skeleton */}
        <div className="mb-6">
          {/* Title */}
          <div className="h-9 lg:h-10 w-2/3 bg-muted-foreground/20 rounded-md mb-4"></div>

          {/* Description lines */}
          <div className="space-y-2.5">
            <div className="h-4 w-full bg-muted-foreground/10 rounded"></div>
            <div className="h-4 w-11/12 bg-muted-foreground/10 rounded"></div>
            <div className="h-4 w-4/5 bg-muted-foreground/10 rounded"></div>
          </div>
        </div>

        {/* Highlights Skeleton */}
        <div className="mb-8">
          {/* "What's special?" label */}
          <div className="h-3 w-28 bg-muted-foreground/20 rounded mb-4"></div>

          <div className="grid grid-cols-2 sm:flex flex-wrap gap-x-3 gap-y-3 border-t border-border/50 pt-4 mb-8">
            {/* Generate 4 dummy highlight items */}
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center">
                <span className="text-border mr-3">•</span>
                <div className="h-4 w-20 sm:w-24 bg-muted-foreground/10 rounded"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer: Price & CTA Skeleton */}
        <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between mt-auto">
          <div>
            {/* "Starting from" */}
            <div className="h-3 w-24 bg-muted-foreground/20 rounded mb-2"></div>
            {/* Price */}
            <div className="h-8 w-32 bg-muted-foreground/20 rounded"></div>
          </div>

          {/* Button CTA */}
          <div className="h-14 w-full sm:w-56 bg-muted-foreground/20 rounded-md"></div>
        </div>
      </div>
    </div>
  );
}
