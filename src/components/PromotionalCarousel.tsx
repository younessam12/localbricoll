"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { PromoBanner } from "@/lib/site-config-shared";

export function PromotionalCarousel({ banners, lang }: { banners: PromoBanner[]; lang: "fr" | "ar" | "en" }) {
  const now = Date.now();
  const [clock, setClock] = useState(now);
  const slides = useMemo(() => {
    return banners
      .filter((banner) => banner.active && (!banner.startsAt || new Date(banner.startsAt).getTime() <= clock) && (!banner.endsAt || new Date(banner.endsAt).getTime() > clock))
      .sort((a, b) => a.order - b.order);
  }, [banners, clock]);
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => setIndex((current) => Math.min(current, slides.length - 1)), [slides.length]);
  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const active = slides[index];
  if (!active) return null;
  const copy = active.copy[lang] ?? active.copy.fr;
  const rtl = lang === "ar";
  const previous = () => setIndex((current) => (current - 1 + slides.length) % slides.length);
  const next = () => setIndex((current) => (current + 1) % slides.length);

  return (
    <section id="promo-banner" dir={rtl ? "rtl" : "ltr"} className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <div
        className="relative isolate flex min-h-[220px] overflow-hidden rounded-[24px] bg-[#123c29] text-white shadow-[0_22px_54px_-25px_rgba(17,50,34,.32)] sm:min-h-[280px] sm:rounded-[28px] lg:min-h-[340px]"
        style={{ backgroundColor: active.backgroundColor }}
        onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const delta = event.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(delta) > 45) (delta > 0) === rtl ? next() : previous();
          touchStart.current = null;
        }}
      >
        {active.imageUrl && <img src={active.imageUrl} alt="" aria-hidden="true" className={`absolute inset-0 -z-20 h-full w-full object-cover object-center ${rtl ? "" : "scale-x-[-1]"}`} />}
        <div className={`pointer-events-none absolute inset-0 -z-10 ${rtl ? "bg-gradient-to-l from-[#0d3525]/65 via-[#0d3525]/24 to-transparent" : "bg-gradient-to-r from-[#0d3525]/65 via-[#0d3525]/24 to-transparent"}`} />
        <div className="relative z-10 flex w-full items-center p-5 sm:p-8 md:w-[62%] md:p-9 lg:w-[55%] lg:p-12">
          <div className="max-w-[72%] sm:max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-400 px-3 py-1.5 text-[11px] font-black uppercase tracking-wide text-[#243126] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" /> {copy.label}
            </span>
            <h1 className="mt-3 text-2xl font-black leading-[1.1] tracking-tight sm:mt-4 sm:text-4xl lg:text-5xl">{copy.title}</h1>
            <p className="mt-2 text-xs font-semibold leading-5 text-white/90 sm:mt-3 sm:text-base sm:leading-6">{copy.subtitle}</p>
            <Link href={active.buttonLink} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-extrabold text-[#173f2d] shadow-md transition hover:-translate-y-0.5 hover:bg-orange-50 hover:shadow-lg sm:mt-6 sm:min-h-12 sm:px-5 sm:py-3">
              {copy.buttonText}<span aria-hidden="true">{rtl ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}</span>
            </Link>
          </div>
        </div>
        {slides.length > 1 && (
          <>
            <button type="button" onClick={previous} aria-label={lang === "fr" ? "Bannière précédente" : lang === "ar" ? "الإعلان السابق" : "Previous banner"} className="absolute start-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur transition hover:bg-white/25 lg:flex"><ChevronLeft className="h-5 w-5 rtl:rotate-180" /></button>
            <button type="button" onClick={next} aria-label={lang === "fr" ? "Bannière suivante" : lang === "ar" ? "الإعلان التالي" : "Next banner"} className="absolute end-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur transition hover:bg-white/25 lg:flex"><ChevronRight className="h-5 w-5 rtl:rotate-180" /></button>
          </>
        )}
      </div>
      <div className="flex h-8 items-center justify-center gap-2" aria-label={lang === "fr" ? "Diapositives" : lang === "ar" ? "الإعلانات" : "Slides"}>
        {slides.map((slide, dot) => <button key={slide.id} type="button" onClick={() => setIndex(dot)} aria-label={`${lang === "fr" ? "Afficher la bannière" : lang === "ar" ? "عرض الإعلان" : "Show banner"} ${dot + 1}`} aria-current={dot === index} className={`h-1.5 rounded-full transition-all ${dot === index ? "w-7 bg-[#14432f]" : "w-1.5 bg-[#b8c8bc] hover:bg-[#14432f]/55"}`} />)}
      </div>
    </section>
  );
}
