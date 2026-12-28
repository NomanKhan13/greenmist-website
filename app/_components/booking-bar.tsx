"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { createPortal } from "react-dom";

const emptySubscribe = () => () => {};

export function BookingBar({ name, price }: { name: string; price: number }) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const searchParams = useSearchParams();

  // Guard clause for hydration/SSR safety
  if (!mounted || (!name && !price)) return null;

  const proceedParams = new URLSearchParams(searchParams.toString());
  proceedParams.set("showBooking", "true");

  const barContent = (
    <div className="fixed bottom-0 left-0 right-0 bg-background/70 backdrop-blur-xl border-t border-border/30 px-4 py-4 md:py-6 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] z-40 animate-in slide-in-from-bottom-full duration-300">
      <div className="container max-w-7xl mx-auto flex flex-col sm:flex-row justify-between gap-4 items-center">
        <div className="flex gap-2 sm:gap-6 items-center justify-between sm:justify-start w-full sm:w-auto text-center sm:text-left">
          <div>
            <p className="text-[10px] uppercase text-left tracking-widest text-primary font-bold mb-1">
              Selected Room
            </p>
            <p className="font-serif text-lg text-foreground">{name}</p>
          </div>

          <div className="hidden sm:block w-px h-10 bg-border/50"></div>

          <div>
            <div className="flex items-baseline gap-1.5 justify-center sm:justify-start">
              <span className="text-2xl font-serif font-medium text-foreground">
                ₹{price.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">/ night</span>
            </div>
          </div>
        </div>

        <Button
          asChild
          variant="secondary"
          className="w-full sm:w-auto h-12 rounded-lg px-10 text-sm tracking-wide font-medium"
        >
          <Link href={`?${proceedParams.toString()}`} scroll={false}>
            Continue to Booking
          </Link>
        </Button>
      </div>
    </div>
  );

  return createPortal(barContent, document.body);
}
