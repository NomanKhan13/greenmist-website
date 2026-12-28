import { Suspense } from "react";
import Hero from "./_components/hero";
import PropertyHighlights from "./_components/property-highlights";
import ExperiencePerksBand from "./_components/experience-perks-band";
import SocialProof from "./_components/social-proof";
import { PropertyHighlightsSkeleton } from "./_components/property-highlights-shimmer";

export default async function Page() {
  return (
    <>
      <Hero />
      <Suspense fallback={<PropertyHighlightsSkeleton />}>
        <PropertyHighlights />
      </Suspense>
      <ExperiencePerksBand />
      <SocialProof />
    </>
  );
}
