"use client";
import { startTransition, useOptimistic } from "react";
import ReservationCard from "./reservation-card";
import { ReservationProp } from "@/app/account/reservations/page";
import { deleteReservationAction } from "@/app/_lib/booking-actions";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button"; // Adjust path if needed

export default function ReservationsList({
  reservations,
}: {
  reservations: ReservationProp[] | [];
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

      // Note: You mentioned changing this to a "cancelling" status update later!
      const result = await deleteReservationAction(id);

      if (!result.success) {
        toast.error(
          result.error || "Failed to cancel reservation. Please try again.",
        );
        console.log(result.error);
      } else {
        toast.success("Reservation cancelled successfully");
      }
    });
  };

  // 1. Luxury Minimalist Empty State
  if (!optimisticReservations || optimisticReservations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 border border-border/30 rounded-2xl bg-transparent text-center">
        {/* Editorial Eyebrow Text */}
        <p className="text-[11px] text-muted-foreground/60 uppercase tracking-[0.2em] font-semibold mb-4">
          No Retreats Found
        </p>

        {/* Serif Header */}
        <h4 className="text-2xl font-serif text-foreground mb-3">
          You have no upcoming reservations.
        </h4>

        {/* Muted Description */}
        <p className="text-muted-foreground text-sm tracking-wide mb-8 max-w-md leading-relaxed">
          It looks like you haven&apos;t booked your next escape yet. Discover
          our collection of luxurious stays and experience nature without
          compromising on elegance.
        </p>

        {/* Premium CTA matching your new button styles */}
        <Button
          variant="secondary"
          className="h-12 px-8 rounded-lg text-sm font-medium transition-all hover:bg-secondary/80"
          asChild
        >
          <Link href="/stays">Explore Retreats</Link>
        </Button>
      </div>
    );
  }

  // 2. Standard List Render
  return (
    <div className="flex flex-col gap-6">
      {optimisticReservations.map((res) => (
        <ReservationCard
          reservation={res}
          key={res.id}
          onDelete={handleCancel}
        />
      ))}
    </div>
  );
}
