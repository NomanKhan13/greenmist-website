export function PropertyHighlightsSkeleton() {
  return (
    <section className="py-24 md:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* HEADER SKELETON */}
        <div className="mb-16 md:mb-20 max-w-2xl animate-pulse">
          {/* Title */}
          <div className="h-10 md:h-14 w-3/4 bg-muted rounded-md mb-6"></div>
          {/* Description */}
          <div className="h-6 w-full max-w-lg bg-muted rounded-md mb-2"></div>
          <div className="h-6 w-4/5 max-w-md bg-muted rounded-md"></div>
        </div>

        {/* GRID SKELETON */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 md:gap-8 lg:gap-12 mb-16">
          {/* Generate 3 skeleton cards to match the expected data */}
          {[1, 2, 3].map((item) => (
            <article key={item} className="flex flex-col animate-pulse">
              {/* Image Skeleton */}
              <div className="w-full aspect-video lg:aspect-4/5 mb-6 rounded-xl bg-muted"></div>

              {/* Title Skeleton */}
              <div className="h-8 w-2/3 bg-muted rounded-md mb-4"></div>

              {/* Description Skeleton (multiple lines) */}
              <div className="space-y-3 mb-6 grow">
                <div className="h-4 w-full bg-muted rounded"></div>
                <div className="h-4 w-11/12 bg-muted rounded"></div>
                <div className="h-4 w-4/5 bg-muted rounded"></div>
              </div>

              {/* Footer Skeleton */}
              <div className="flex items-center justify-between border-t border-border pt-5 mt-auto">
                <div>
                  {/* "Starting from" text */}
                  <div className="h-3 w-20 bg-muted rounded mb-2"></div>
                  {/* Price */}
                  <div className="h-8 w-32 bg-muted rounded"></div>
                </div>

                {/* Explore link text + icon */}
                <div className="h-4 w-20 bg-muted rounded"></div>
              </div>
            </article>
          ))}
        </div>

        {/* COMPARE BUTTON SKELETON */}
        <div className="flex justify-center border-t border-border pt-12 animate-pulse">
          <div className="h-12 w-56 bg-muted rounded-lg"></div>
        </div>
      </div>
    </section>
  );
}
