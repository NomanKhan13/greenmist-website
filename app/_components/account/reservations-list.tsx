"use client";
import { startTransition, useOptimistic } from "react";
import ReservationCard from "./reservation-card";
import { ReservationProp } from "@/app/_lib/types";
import { deleteReservationAction } from "@/app/_lib/booking-actions";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function ReservationsList({
  reservations,
  todayIso,
}: {
  reservations: ReservationProp[] | [];
  todayIso: string;
}) {
  const [optimisticReservations, removeOptimisticReservation] = useOptimistic(
    reservations,
    (currentReservations, idToRemove) =>
      currentReservations.filter((res) => res.id !== idToRemove),
  );

  const handleCancel = (id: string) => {
    if (!id) return;
    startTransition(async () => {
      removeOptimisticReservation(id);

      const result = await deleteReservationAction(id);

      if (!result.ok) {
        toast.error(
          result.error || "Failed to cancel reservation. Please try again.",
        );
      } else {
        toast.success("Reservation cancelled successfully");
      }
    });
  };

  if (!optimisticReservations || optimisticReservations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 border border-border/70 dark:border-white/[0.08] rounded-2xl bg-white dark:bg-card/40 text-center">
        <p className="text-[11px] text-muted-foreground uppercase tracking-[0.2em] font-semibold mb-4">
          No Retreats Found
        </p>

        <h4 className="text-2xl font-serif font-medium text-foreground mb-3">
          You have no upcoming reservations.
        </h4>

        <p className="text-muted-foreground text-sm tracking-wide mb-8 max-w-md leading-relaxed">
          It looks like you haven&apos;t booked your next escape yet. Discover
          our collection of luxurious stays and experience nature without
          compromising on elegance.
        </p>

        <Button
          className="h-12 px-8 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99] text-sm font-medium transition-all group"
          asChild
        >
          <Link href="/stays">
            <span>Explore Retreats</span>
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              size={17}
              strokeWidth={1.75}
              className="ml-2 transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </Link>
        </Button>
      </div>
    );
  }

  const upcomingReservations = optimisticReservations
    .filter((res) => res.check_in.slice(0, 10) >= todayIso)
    .sort((a, b) =>
      a.check_in.slice(0, 10).localeCompare(b.check_in.slice(0, 10)),
    );

  const pastReservations = optimisticReservations
    .filter((res) => res.check_in.slice(0, 10) < todayIso)
    .sort((a, b) =>
      b.check_in.slice(0, 10).localeCompare(a.check_in.slice(0, 10)),
    );

  return (
    <div className="space-y-10">
      {upcomingReservations.length > 0 && (
        <section>
          <h2 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-4">
            Upcoming Stays
          </h2>
          <div className="flex flex-col gap-5">
            {upcomingReservations.map((res) => (
              <ReservationCard
                reservation={res}
                todayIso={todayIso}
                key={res.id}
                onDelete={handleCancel}
              />
            ))}
          </div>
        </section>
      )}

      {pastReservations.length > 0 && (
        <section>
          <h2 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-4">
            Past Stays
          </h2>
          <div className="flex flex-col gap-5">
            {pastReservations.map((res) => (
              <ReservationCard
                reservation={res}
                todayIso={todayIso}
                key={res.id}
                onDelete={handleCancel}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
