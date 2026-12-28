"use client";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RoomDetails } from "@/app/_lib/types";
import { formatCurrency } from "@/app/_utils/format";
import useRoomSelection from "./useRoomSelection";
import clsx from "clsx";

function formatBedType(bedType: string) {
  return bedType
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function RoomCard({
  room,
  roomsRequired,
}: {
  room: RoomDetails;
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

  const specs = [
    `${room.max_adults} ${room.max_adults === 1 ? "Adult" : "Adults"}`,
    ...(Number(room.max_kids) > 0
      ? [`${room.max_kids} ${Number(room.max_kids) === 1 ? "Kid" : "Kids"}`]
      : []),
    `${Number(room.size).toLocaleString("en-IN")} sq ft`,
    `${room.bed_count} ${formatBedType(room.bed_type)}`,
  ];

  return (
    <div
      className={clsx(
        "relative flex flex-col lg:flex-row overflow-hidden rounded-2xl border transition-all duration-500 group mb-10",
        isRoomSelected
          ? "border-primary/30 bg-primary/5 ring-1 ring-primary/20 shadow-lg scale-[1.01]"
          : "border-border/70 dark:border-white/[0.08] bg-transparent hover:bg-foreground/[0.02] dark:hover:bg-white/[0.025] hover:border-border dark:hover:border-white/15",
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
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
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

          <p className="text-[13px] font-medium text-muted-foreground/90 mb-8">
            {specs.join(" · ")}
          </p>
        </div>

        {/* Footer: Price + CTA */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-2 mt-auto">
          <div>
            <span className="block text-[10px] text-muted-foreground uppercase tracking-widest mb-1">
              Starting from
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-serif font-medium text-foreground tabular-nums">
                {formatCurrency(room.price_per_night)}
              </span>
              <span className="text-xs text-muted-foreground">/ night</span>
            </div>
            <span className="block text-[11px] text-muted-foreground mt-0.5">
              incl. breakfast
            </span>
          </div>

          <div className="flex flex-col items-start sm:items-end w-full sm:w-auto">
            {isRoomAvailable && room.rooms_remaining > 0 && (
              <span className="text-[10px] uppercase tracking-widest text-foreground/75 dark:text-white/75 font-medium pr-1 mb-2.5">
                {room.rooms_remaining}{" "}
                {room.rooms_remaining === 1 ? "Room" : "Rooms"} Available
              </span>
            )}

            <Button
              variant="outline"
              className={clsx(
                "group/cta h-12 px-8 rounded-lg w-full sm:w-auto transition-all duration-300 cursor-pointer",
                !isRoomAvailable
                  ? "border border-border bg-transparent text-muted-foreground"
                  : isRoomSelected
                    ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
                    : "border border-foreground/25 bg-foreground/[0.02] text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary dark:border-white/25 dark:bg-white/[0.03] dark:text-foreground dark:hover:bg-primary dark:hover:text-primary-foreground dark:hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary",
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
                  icon={ArrowRight02Icon}
                  size={18}
                  color="currentColor"
                  strokeWidth={1.5}
                  className="ml-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover/cta:translate-x-0.5"
                />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
