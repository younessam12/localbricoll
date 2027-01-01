"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./pricing-banner-slider.css";

const banners = [
  { src: "/images/sub-earn.jpg", alt: "Earn from your equipment" },
  { src: "/images/sub-bookings.jpg", alt: "Receive booking requests" },
  { src: "/images/sub-unlimited.jpg", alt: "List equipment without limits" },
  { src: "/images/sub-trust.jpg", alt: "Build trust with customers" },
];

export function PricingBannerSlider() {
  const [active, setActive] = useState(0);
  const pointerStart = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setActive(index => (index + 1) % banners.length), 4000);
    return () => window.clearInterval(timer);
  }, []);

  function move(step: number) {
    setActive(index => (index + step + banners.length) % banners.length);
  }

  return <section className="pricing-banner-section" aria-label="Subscription highlights">
    <div className="pricing-banner-slider"
      onPointerDown={event => {
        if ((event.target as HTMLElement).closest("button")) return;
        pointerStart.current = event.clientX;
      }}
      onPointerUp={event => {
        if (pointerStart.current === null) return;
        const distance = event.clientX - pointerStart.current;
        pointerStart.current = null;
        if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
      }}
      onPointerCancel={() => { pointerStart.current = null; }}>
      <div className="pricing-banner-track" style={{ transform: `translateX(-${active * 100}%)` }}>
        {banners.map(banner => <div className="pricing-banner-slide" key={banner.src}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={banner.src} alt={banner.alt} draggable={false}/>
        </div>)}
      </div>
      <button type="button" className="pricing-banner-arrow pricing-banner-prev" aria-label="Previous subscription banner" onClick={() => move(-1)}><ChevronLeft aria-hidden="true"/></button>
      <button type="button" className="pricing-banner-arrow pricing-banner-next" aria-label="Next subscription banner" onClick={() => move(1)}><ChevronRight aria-hidden="true"/></button>
    </div>
    <div className="pricing-banner-dots" role="group" aria-label="Choose a subscription banner">
      {banners.map((banner, index) => <button key={banner.src} type="button" aria-label={`Show subscription banner ${index + 1}`} aria-current={active === index ? "true" : undefined} onClick={() => setActive(index)}/>) }
    </div>
  </section>;
}
