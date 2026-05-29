"use client";
import { ArrowUpRight } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RoomDetails } from "./rooms-list";
import useRoomSelection from "./useRoomSelection";
import clsx from "clsx";

export default function RoomCard({
  room,
  index,
  roomsRequired,
}: {
  room: RoomDetails;
  index: number;
  roomsRequired: number | null;
}) {
  const isRoomAvailable =
    room.is_active && roomsRequired
      ? roomsRequired <= room.rooms_remaining
      : false;

  const { isRoomSelected, toggleRoomSelect } = useRoomSelection(
    room.slug,
    isRoomAvailable,
  );

  return (
    <div
      className={clsx(
        `relative flex flex-col lg:flex-row overflow-hidden rounded-2xl border transition-all duration-500 group mb-10`,
        isRoomSelected
          ? "border-primary/30 bg-primary/5 ring-1 ring-primary/20 shadow-lg scale-[1.01]"
          : "border-border xl:border-border/60 bg-transparent hover:bg-secondary dark:hover:bg-secondary/30 hover:border-border/80",
      )}
    >
      {!isRoomAvailable && (
        <div className="absolute inset-0 z-20 bg-background/60 backdrop-blur-[2px] p-8 flex justify-center items-center lg:justify-start lg:items-start">
          <Badge
            variant="secondary"
            className="px-6 py-3 text-sm tracking-widest uppercase"
          >
            Sold out for these dates
          </Badge>
        </div>
      )}

      {/* Image Section - Fixed strict aspect ratio, NO overlapping */}
      <div className="w-full lg:w-2/5 xl:w-1/3 relative overflow-hidden">
        <div className="aspect-4/3 lg:h-full w-full relative">
          <Image
            fill
            src={room.thumbnail || "https://placehold.net/default.svg"}
            alt={room.name}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
      </div>

      {/* Content Section - Structured like a menu item */}
      <div className="w-full lg:w-3/5 xl:w-2/3 p-4 py-6 sm:p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">
              {room.ideal_for}
            </p>
            {isRoomSelected && (
              <Badge
                variant="outline"
                className="bg-primary/10 text-primary border-primary/20 pointer-events-none px-3 py-1"
              >
                Selected
              </Badge>
            )}
          </div>

          <h3 className="text-2xl md:text-3xl font-serif text-foreground mb-3">
            {room.name}
          </h3>

          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-6">
            {room.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-muted-foreground/80 mb-8">
            <span className="font-medium">{room.max_adults} Adults</span>
            <span className="text-muted-foreground/60">•</span>
            <span className="font-medium">
              {Number(room.max_kids) || "0"} Kids
            </span>
            <span className="text-muted-foreground/60">•</span>
            <span className="font-medium">{room.size} sqft</span>
            <span className="text-muted-foreground/60">•</span>
            <span className="font-medium">
              {room.bed_count} {room.bed_type}
            </span>
          </div>
        </div>

        {/* Footer: Price + CTA */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-border/60 pt-6 mt-auto">
          <div>
            <span className="block text-[10px] text-muted-foreground uppercase tracking-widest mb-1">
              Starting from
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-serif font-medium text-foreground">
                ₹{room.price_per_night.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">/ night</span>
            </div>
          </div>

          <Button
            variant={isRoomSelected ? "outline" : "secondary"}
            className={clsx(
              "group/cta bg-foreground/90 text-background h-12 px-8 hover:bg-primary hover:text-primary-foreground rounded-lg transition-all duration-300",
              isRoomSelected &&
                "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary",
            )}
            disabled={!isRoomAvailable}
            onClick={toggleRoomSelect}
          >
            <span className="text-sm font-medium tracking-wide">
              {!isRoomAvailable
                ? "Not Available"
                : isRoomSelected
                  ? "Selected"
                  : "Select Room"}
            </span>
            {!isRoomSelected && isRoomAvailable && (
              <HugeiconsIcon
                icon={ArrowUpRight}
                size={16}
                strokeWidth={2}
                className="ml-2 transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
              />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
