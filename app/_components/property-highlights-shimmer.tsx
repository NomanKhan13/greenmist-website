export function PropertyHighlightsSkeleton() {
  return (
    <section className="py-24 md:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* HEADER SKELETON */}
        <div className="mb-16 md:mb-20 max-w-2xl animate-pulse">
          <div className="h-3 w-28 bg-muted rounded mb-3" />
          <div className="h-10 md:h-14 w-3/4 bg-muted rounded-md mb-6" />
          <div className="h-6 w-full max-w-lg bg-muted rounded-md mb-2" />
          <div className="h-6 w-4/5 max-w-md bg-muted rounded-md" />
        </div>

        {/* GRID SKELETON */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8 xl:gap-10">
          {[1, 2, 3].map((item) => (
            <article key={item} className="flex flex-col animate-pulse">
              <div className="w-full aspect-video lg:aspect-4/5 mb-5 rounded-xl bg-muted" />
              <div className="flex flex-col grow">
                <div className="h-3 w-36 bg-muted rounded mb-3" />
                <div className="h-7 w-2/3 bg-muted rounded-md mb-3" />
                <div className="space-y-2 mb-6">
                  <div className="h-4 w-full bg-muted rounded" />
                  <div className="h-4 w-4/5 bg-muted rounded" />
                </div>
                <div className="flex items-end justify-between pt-2 mt-auto">
                  <div>
                    <div className="h-3 w-20 bg-muted rounded mb-2" />
                    <div className="h-7 w-32 bg-muted rounded mb-1" />
                    <div className="h-3 w-20 bg-muted rounded" />
                  </div>
                  <div className="h-4 w-24 bg-muted rounded" />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* COMPARE BUTTON + PERKS SKELETON */}
        <div className="mt-10 flex flex-col items-center gap-6 animate-pulse">
          <div className="h-12 w-56 bg-muted rounded-lg" />
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            <div className="h-3.5 w-36 bg-muted rounded" />
            <div className="h-3.5 w-40 bg-muted rounded" />
            <div className="h-3.5 w-36 bg-muted rounded" />
          </div>
        </div>
      </div>
    </section>
  );
}
