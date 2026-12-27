"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";

const banners = [
  { image: "construction", category: "construction", label: { ar: "معدات البناء", fr: "Matériel de construction", en: "Construction equipment" } },
  { image: "tools", category: "household", label: { ar: "أدوات الورش", fr: "Outillage", en: "Tools" } },
  { image: "camera", category: "photography", label: { ar: "الكاميرات والدرون", fr: "Caméras et drones", en: "Cameras and drones" } },
  { image: "farm", category: "agriculture", label: { ar: "معدات الفلاحة", fr: "Matériel agricole", en: "Farm equipment" } },
];

export function CategoryBannerCarousel() {
  const { lang } = useLang();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [touching, setTouching] = useState(false);
  const [focused, setFocused] = useState(false);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const move = (delta: number) => setIndex(current => (current + delta + banners.length) % banners.length);

  useEffect(() => {
    if (hovered || touching || focused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % banners.length), 4000);
    return () => window.clearInterval(timer);
  }, [hovered, touching, focused]);

  const words = {
    ar: { previous: "الإعلان السابق", next: "الإعلان التالي", slide: "عرض الإعلان" },
    fr: { previous: "Bannière précédente", next: "Bannière suivante", slide: "Afficher la bannière" },
    en: { previous: "Previous banner", next: "Next banner", slide: "Show banner" },
  }[lang];

  return (
    <section id="category-banners" aria-label={lang === "ar" ? "عروض المعدات" : lang === "fr" ? "Bannières matériel" : "Equipment banners"}
      className="mx-auto max-w-7xl scroll-mt-32 px-3 sm:px-6 lg:px-8"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div dir="ltr" className="relative overflow-hidden rounded-2xl bg-[#14432f]"
        onTouchStart={event => { start.current = event.touches[0].clientX; swiped.current = false; setTouching(true); }}
        onTouchEnd={event => {
          if (start.current !== null) {
            const delta = event.changedTouches[0].clientX - start.current;
            if (Math.abs(delta) > 40) { swiped.current = true; move(delta < 0 ? 1 : -1); }
          }
          start.current = null;
          setTouching(false);
        }}
        onTouchCancel={() => { start.current = null; setTouching(false); }}>
        <div className="flex transition-transform duration-500 ease-in-out motion-reduce:transition-none" style={{ transform: `translateX(-${index * 100}%)` }}>
          {banners.map((banner, i) => (
            <Link key={banner.image} href={`/equipment?category=${banner.category}`}
              tabIndex={i === index ? 0 : -1} aria-hidden={i !== index}
              onClick={event => { if (swiped.current) { event.preventDefault(); swiped.current = false; } }}
              className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden md:aspect-[21/9]">
              <Image src={`/banners/banner-${banner.image}.webp`} alt={banner.label[lang]} fill
                sizes="(max-width: 767px) 100vw, 1200px" priority={i === 0}
                className="object-contain object-center md:object-cover" />
            </Link>
          ))}
        </div>
        <button type="button" onClick={() => move(-1)} aria-label={words.previous}
          className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white hover:bg-black/65 sm:left-4 sm:h-11 sm:w-11"><ChevronLeft size={22}/></button>
        <button type="button" onClick={() => move(1)} aria-label={words.next}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white hover:bg-black/65 sm:right-4 sm:h-11 sm:w-11"><ChevronRight size={22}/></button>
      </div>
      <div className="flex justify-center gap-2 py-3">
        {banners.map((banner, i) => <button key={banner.image} type="button" onClick={() => setIndex(i)}
          aria-label={`${words.slide} ${i + 1}`} aria-current={i === index}
          className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-[#14432f]" : "w-2 bg-stone-300"}`}/>)}
      </div>
    </section>
  );
}



