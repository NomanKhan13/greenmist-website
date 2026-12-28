import { Suspense } from "react";
import ReservationsList from "@/app/_components/account/reservations-list";
import { UpdateReservation } from "@/app/_components/account/update-reservation";
import { createClient } from "@/app/_lib/supabase-server";
import { ReservationProp } from "@/app/_lib/types";

export default async function MyReservations() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const email = user?.email || user?.user_metadata?.email;

  async function getBookings() {
    const { data, error } = await supabase
      .from("bookings")
      .select(
        "status, check_in, check_out, id, numAdults, numKids, roomsCount, booking_code, add_ons, totalPriceAtBooking, properties(name, slug), roomType(name, pricePerNight, id, maxAdults, maxKids)",
      )
      .eq("email", email);

    if (error) {
      console.error("ERROR FETCHING BOOKINGS", error);
      return null;
    }
    return data;
  }

  async function getAddOns() {
    const { data, error } = await supabase.from("addOns").select("*");
    if (error) {
      console.error("ERROR FETCHING ADD-ONS", error);
      return null;
    }
    return data;
  }

  const [bookingsData, addOnsData] = await Promise.all([
    getBookings(),
    getAddOns(),
  ]);

  const reservations = bookingsData as ReservationProp[] | null;
  const todayIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
      <h1 className="text-3xl font-serif font-medium tracking-wide mb-2 text-foreground">
        Your Reservations.
      </h1>
      <p className="text-muted-foreground mb-10 text-sm tracking-wide">
        Manage your upcoming escapes and revisit past stays.
      </p>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-44 w-full rounded-2xl bg-secondary/40 animate-pulse" />
            <div className="h-44 w-full rounded-2xl bg-secondary/40 animate-pulse" />
          </div>
        }
      >
        <ReservationsList
          reservations={reservations || []}
          todayIso={todayIso}
        />
      </Suspense>
      <Suspense fallback={null}>
        <UpdateReservation
          reservations={reservations}
          addOnsData={addOnsData || []}
        />
      </Suspense>
    </div>
  );
}
