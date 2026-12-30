"use client";

import { AnimatedMarqueeHero } from "@/components/ui/animated-marquee-hero";
import { useSiteConfig } from "@/components/SiteConfigProvider";

export function CategoryMarqueeHero({ images }: { images: string[] }) {
  const config = useSiteConfig();
  return (
    <AnimatedMarqueeHero
      tagline={config.tagline}
      title="Choose the type of equipment"
      description="Workshop equipment, agriculture, transportation, parties, and professional tools"
      ctaText="Voir les équipements"
      ctaHref="#featured"
      images={images}
    />
  );
}
