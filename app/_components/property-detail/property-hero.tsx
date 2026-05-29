import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const SUPABASE_IMG_BASE_URL = process.env.NEXT_PUBLIC_SUPABASE_BASE_IMG_URL;

export default function PropertyHero({
  name,
  thumbnail,
  location,
  startsFrom,
}: {
  name: string;
  thumbnail: string;
  location: string;
  startsFrom: number;
}) {
  return (
    <div className="relative h-[75vh] md:h-[85vh] w-full rounded-b-3xl md:rounded-b-[3rem] overflow-hidden">
      <div className="absolute left-0 top-0 w-full h-full">
        <Image
          fill
          src={`${SUPABASE_IMG_BASE_URL}${thumbnail}`}
          alt={name}
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 z-0 bg-black/20" />
        <div className="absolute inset-x-0 top-0 h-48 z-0 bg-linear-to-b from-black/80 to-transparent" />
        <div className="hidden dark:block absolute inset-x-0 bottom-0 h-1/2 z-0 bg-linear-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="absolute top-12 left-4 md:top-16 md:left-8 lg:left-12 xl:left-24 z-20">
        <Button variant="ghost" asChild>
          <Link href="/stays" className="flex items-center gap-3 text-white">
            <HugeiconsIcon icon={ArrowLeft02Icon} size={18} strokeWidth={2} />
            <span className="tracking-[0.2em] text-[10px] md:text-[11px] uppercase font-semibold">
              Back to Retreats
            </span>
          </Link>
        </Button>
      </div>

      <div className="absolute bottom-0 left-0 w-full px-4 md:px-12 pb-12 md:pb-16 z-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 max-w-4xl">
            {/* Elegant Location Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white font-bold">
                {location}
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif text-white leading-[1.1] drop-shadow-xl">
              {name}
            </h1>
          </div>

          {/* Pricing Block */}
          <div className="md:text-right shrink-0 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 mb-2 font-semibold">
              Starting From
            </p>
            <div className="flex items-baseline md:justify-end gap-1.5 text-white">
              <span className="text-4xl md:text-5xl font-serif font-medium">
                ₹{startsFrom.toLocaleString()}
              </span>
              <span className="text-sm font-sans text-white/70">/ night</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
