"use client";

import { ThreeDMarquee } from "@/components/ui/3d-marquee";
import { marqueeCategories, marqueePhoto, marqueeTitle } from "@/lib/marquee-categories";
import { useLang } from "./LanguageProvider";

export function HomeCategoryMarquee() {
  const { lang } = useLang();
  const cards = Array.from({ length: 4 }, (_, column) =>
    marqueeCategories.map((_, row) => {
      const category = marqueeCategories[(row + column * 2) % marqueeCategories.length];
      return {
        image: marqueePhoto(category.slug, column),
        label: category.names[lang],
        href: `/equipment?category=${category.slug}`,
      };
    })
  ).flat();
  return <section id="categories" className="home-category-marquee mx-auto w-full max-w-7xl bg-white px-4 py-8 sm:px-6 sm:py-12">
    <h2 className="mb-6 text-center text-4xl font-medium leading-tight tracking-tight text-[#1a1a1a] sm:mb-8 sm:text-5xl lg:text-6xl"
      style={{ fontFamily: lang === "ar" ? "Cairo, sans-serif" : '"Orbit Newsreader", Georgia, serif',
        fontSize: "clamp(2rem, 4.4vw, 4.8rem)", fontWeight: 500, lineHeight: 1.06,
        letterSpacing: lang === "ar" ? "0" : "-.045em" }}>{marqueeTitle(lang)}</h2>
    <ThreeDMarquee images={cards.map(c => c.image)} labels={cards.map(c => c.label)} hrefs={cards.map(c => c.href)}
      allLabel={{ en: "Look at all", fr: "Tout voir", ar: "شوف الكل" }[lang]} />
  </section>;
}
