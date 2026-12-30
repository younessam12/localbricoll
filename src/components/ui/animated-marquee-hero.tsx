"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type AnimatedMarqueeHeroProps = {
  tagline: string;
  title: ReactNode;
  description: string;
  ctaText: string;
  ctaHref: string;
  images: string[];
};

export function AnimatedMarqueeHero({
  tagline, title, description, ctaText, ctaHref, images,
}: AnimatedMarqueeHeroProps) {
  const reducedMotion = useReducedMotion();
  const group = [...images, ...images];

  return (
    <div className="marquee-hero">
      <div className="marquee-hero-copy">
        <p className="marquee-hero-tagline">{tagline}</p>
        <motion.h2
          initial={reducedMotion ? false : { opacity: 0.9, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.45 }}
        >
          {title}
        </motion.h2>
        <p className="marquee-hero-description">{description}</p>
        <motion.a
          href={ctaHref}
          className="action-primary marquee-hero-cta"
          whileHover={reducedMotion ? undefined : { scale: 1.04 }}
          whileTap={reducedMotion ? undefined : { scale: 0.97 }}
        >
          {ctaText}
        </motion.a>
      </div>
      {group.length > 0 && (
        <div className="marquee-hero-window" dir="ltr" aria-hidden="true">
          <motion.div
            className="marquee-hero-track"
            initial={false}
            animate={reducedMotion ? { x: "0%" } : { x: ["-50%", "0%"] }}
            transition={reducedMotion ? { duration: 0 } : { ease: "linear", duration: 40, repeat: Infinity }}
          >
            {[0, 1].map(copy => (
              <div className="marquee-hero-group" key={copy}>
                {group.map((src, index) => (
                  <div
                    className="marquee-hero-tile"
                    key={`${copy}-${index}`}
                    style={{ transform: `rotate(${index % 2 === 0 ? -2 : 5}deg)` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" draggable={false}/>
                  </div>
                ))}
              </div>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  );
}
