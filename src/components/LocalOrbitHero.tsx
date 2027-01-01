"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SearchBar } from "./SearchBar";
import "./local-orbit.css";
import "./home-banner-slider.css";

const banners = [
  { image: "/images/banner-promo.jpg", href: "/equipment" },
  { image: "/images/banner-tools.jpg", href: "/equipment?category=household" },
  { image: "/images/banner-heavy.jpg", href: "/equipment?category=construction" },
  { image: "/images/banner-agri.jpg", href: "/equipment?category=agriculture" },
  { image: "/images/banner-photo.jpg", href: "/equipment?category=photography" },
  { image: "/images/banner-events.jpg", href: "/equipment?category=events" },
  { image: "/images/banner-transport.jpg", href: "/equipment?category=transport" },
  { image: "/images/banner-generator.jpg", href: "/equipment?category=construction" },
];

export function LocalOrbitHero({ publishHref }: { publishHref: string; avatars?: string[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const pointerStart = useRef<number | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setActive(current => (current + 1) % banners.length), 4000);
    return () => window.clearInterval(timer);
  }, [paused]);

  function move(step: number) {
    setActive(current => (current + step + banners.length) % banners.length);
  }

  return <section className="home-banner-section" aria-label="LocalBrico banners">
    <div className="home-banner-slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
      onPointerDown={event => { pointerStart.current = event.clientX; swiped.current = false; }}
      onPointerUp={event => {
        if (pointerStart.current === null) return;
        const distance = event.clientX - pointerStart.current;
        pointerStart.current = null;
        if (Math.abs(distance) > 45) { swiped.current = true; move(distance > 0 ? -1 : 1); }
      }}
      onPointerCancel={() => { pointerStart.current = null; }}>
      <Link href={banners[active].href} className="home-banner-link" aria-label={`Browse banner ${active + 1} equipment category`}
        onClick={event => { if (swiped.current) { event.preventDefault(); swiped.current = false; } }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={banners[active].image} alt="" fetchPriority={active === 0 ? "high" : "auto"}/>
      </Link>
      <button type="button" className="home-banner-arrow home-banner-prev" aria-label="Previous banner" onClick={() => move(-1)}><ChevronLeft aria-hidden="true"/></button>
      <button type="button" className="home-banner-arrow home-banner-next" aria-label="Next banner" onClick={() => move(1)}><ChevronRight aria-hidden="true"/></button>
    </div>
    <div className="home-banner-dots" role="group" aria-label="Choose a banner">
      {banners.map((banner, index) => <button key={banner.image} type="button" aria-label={`Show banner ${index + 1}`} aria-current={active === index ? "true" : undefined} onClick={() => setActive(index)}/>) }
    </div>
    <div id="orbit-search" className="local-orbit-search"><SearchBar variant="compact" publishHref={publishHref}/></div>
  </section>;
}
