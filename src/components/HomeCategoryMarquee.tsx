"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { marqueeCategories, marqueePhoto, marqueeTitle } from "@/lib/marquee-categories";
import { useLang } from "./LanguageProvider";

export function HomeCategoryMarquee() {
  const { lang } = useLang();
  const reduced = useReducedMotion();
  const categoryLabel = { en: "Categories", fr: "Catégories", ar: "الفئات" }[lang];
  const allLabel = { en: "See all categories", fr: "Voir toutes les catégories", ar: "شوف جميع الفئات" }[lang];
  return <section id="categories" className="mx-auto w-full max-w-7xl bg-white px-4 py-10 sm:px-6 sm:py-16 lg:px-8" dir={lang === "ar" ? "rtl" : "ltr"}>
    <motion.header
      initial={reduced ? false : { y: -12, opacity: .95 }}
      whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: .2 }}
      transition={{ duration: .55 }}
      className="mx-auto mb-8 flex max-w-2xl flex-col items-center gap-4 text-center sm:mb-12"
    >
      <span className="rounded-full border border-neutral-200 px-4 py-1 text-sm font-semibold text-neutral-700">{categoryLabel}</span>
      <h2 className="text-3xl font-semibold leading-tight text-[#1a1a1a] md:text-5xl">{marqueeTitle(lang)}</h2>
    </motion.header>
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      {marqueeCategories.map((category, index) => <motion.div key={category.slug}
        className={index === 4 ? "lg:col-start-2" : undefined}
        initial={reduced ? false : { y: 12, opacity: .95 }}
        whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: .12 }}
        transition={{ duration: .5, delay: reduced ? 0 : (index % 4) * .07 }}
      >
        <Link href={`/equipment?category=${category.slug}`} className="group flex flex-col items-center gap-4 text-center">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={marqueePhoto(category.slug, 0)} alt="" loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:grayscale"/>
          </div>
          <h3 className="text-xl font-medium text-[#1a1a1a] sm:text-2xl">{category.names[lang]}</h3>
        </Link>
      </motion.div>)}
    </div>
    <div className="mt-8 text-center">
      <Link href="/categories" className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-5 py-2 text-sm font-semibold text-[#1a1a1a] hover:border-orange-500">
        {allLabel} <ArrowRight size={16} className={lang === "ar" ? "rotate-180" : ""}/>
      </Link>
    </div>
  </section>;
}
