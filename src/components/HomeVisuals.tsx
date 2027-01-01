"use client";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { categoryLabel } from "@/lib/i18n";
import { useLang } from "./LanguageProvider";

export function HomeCategoryCards() {
  const { lang } = useLang();
  const reduced = useReducedMotion();
  const title = lang === "ar" ? "اختار نوع المعدات" : lang === "fr" ? "Choisissez votre type d’équipement" : "Choose the type of equipment";
  const description = lang === "ar" ? "معدات الورش والفلاحة والنقل والحفلات والأدوات المهنية" : lang === "fr" ? "Matériel d’atelier, agriculture, transport, événements et outils professionnels" : "Workshop equipment, agriculture, transportation, parties, and professional tools";
  return <div className="home-category-content">
    <h2>{title}</h2><p>{description}</p>
    <div className="home-category-grid">
      {CATEGORIES.map((category, index) => <motion.div key={category.slug}
        initial={reduced ? false : { opacity: .85, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ duration: .4, delay: index * .05 }}>
        <Link className="home-category-card" href={`/equipment?category=${category.slug}`}
          onPointerMove={event => {
            if (reduced || event.pointerType !== "mouse") return;
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty("--tilt-x", `${((event.clientY-rect.top)/rect.height-.5)*-7}deg`);
            event.currentTarget.style.setProperty("--tilt-y", `${((event.clientX-rect.left)/rect.width-.5)*7}deg`);
          }}
          onPointerLeave={event => { event.currentTarget.style.setProperty("--tilt-x","0deg"); event.currentTarget.style.setProperty("--tilt-y","0deg"); }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/category-images/category-${index+1}.jpg`} alt="" />
          <span>{categoryLabel(category, lang)}</span><b><ArrowUpRight size={21}/></b>
        </Link>
      </motion.div>)}
    </div>
  </div>;
}

export function HomeHeroBackdrop() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 80]);
  return <div className="home-hero-art" aria-hidden="true">
    <div className="home-hero-orb orb-one"/><div className="home-hero-orb orb-two"/>
    <motion.div className="home-hero-ribbon" style={{ y: reduced ? 0 : y }}>
      {[1,2].map(copy => <div className="home-hero-ribbon-group" key={copy}>
        {[1,2,3,4,5,6].map(n => <div className="home-hero-photo" key={n}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/category-images/category-${n}.jpg`} alt="" />
        </div>)}
      </div>)}
    </motion.div>
  </div>;
}

