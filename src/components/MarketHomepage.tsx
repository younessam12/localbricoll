"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, ChevronDown, ChevronRight, Globe, Grid2X2, HardHat, HelpCircle, Lock, PartyPopper, ShieldCheck, Tractor, Truck, Wrench } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { categoryLabel } from "@/lib/i18n";
import { useLang } from "./LanguageProvider";
import { Logo } from "./Logo";
import { SearchBar } from "./SearchBar";

const icons = [HardHat, Tractor, Camera, PartyPopper, Wrench, Truck];
const colors = ["#e66a16","#27834f","#7855cf","#d94476","#dc8a09","#277a8c"];
export function HomeNavigation({ signedIn }: { signedIn: boolean }) {
  const { lang, setLang } = useLang();
  const fr = lang === "fr", ar = lang === "ar";
  const labels = ar ? ["التصنيفات", "كيفاش كيخدم", "الأثمنة", "المساعدة"] : fr ? ["Catégories", "Comment ça marche", "Tarifs", "Aide"] : ["Categories", "How it works", "Pricing", "Help"];
  return <header className="local-orbit-nav">
    <div className="local-orbit-nav-inner">
      <Link href="/" aria-label="LocalBrico"><Logo/></Link>
      <nav aria-label={ar ? "القائمة" : "Navigation"}>
        {["/#categories", "/#how", "/pricing", "/#how"].map((href, i) => <Link href={href} key={i}>{labels[i]}</Link>)}
      </nav>
      <div className="local-orbit-nav-actions">
        <label className="local-orbit-language" dir="ltr">
          <Globe size={17} aria-hidden="true"/>
          <select value={lang} onChange={event => setLang(event.target.value as typeof lang)} aria-label={ar ? "اللغة" : fr ? "Langue" : "Language"}>
            <option value="en">EN</option>
            <option value="fr">FR</option>
            <option value="ar">AR</option>
          </select>
          <ChevronDown size={13} aria-hidden="true"/>
        </label>
        <Link className="local-orbit-start" href={signedIn ? "/dashboard" : "/auth/register"}>{ar ? "بدا" : fr ? "Commencer" : "Get started"}</Link>
      </div>
    </div>
  </header>;
}

export function MarketHero({ publishHref }: { publishHref: string }) {
  const { lang, t } = useLang();
  const reduced = useReducedMotion();
  const [slide,setSlide] = useState(0);
  const [paused,setPaused] = useState(false);
  const [focused,setFocused] = useState(false);
  const [touch,setTouch] = useState<number | null>(null);
  const slides = [1,2,3,4];
  useEffect(() => {
    if (paused || focused || touch !== null || reduced) return;
    const timer = setInterval(() => setSlide(s => (s+1)%slides.length),4000);
    return () => clearInterval(timer);
  },[paused,focused,touch,reduced]);
  const move = (n: number) => setSlide(s => (s+n+slides.length)%slides.length);
  const title = lang === "ar" ? "كري المعدات اللي محتاج، قريب منك" : lang === "fr" ? "Louez le matériel qu'il vous faut, près de chez vous" : "Rent the equipment you need, near you";
  return <section className="market-hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
    onFocusCapture={() => setFocused(true)} onBlurCapture={e => {if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)}}
    onTouchStart={e => setTouch(e.touches[0].clientX)} onTouchEnd={e => {if(touch !== null){const d=e.changedTouches[0].clientX-touch;if(Math.abs(d)>50)move(d<0?1:-1)}setTouch(null)}} onTouchCancel={() => setTouch(null)}>
    {slides.map((n,i) => <motion.div key={n} className="market-slide" initial={false} animate={{opacity:slide===i?1:0,scale:slide===i&&!reduced?1.06:1}} transition={{opacity:{duration:.65},scale:{duration:5,ease:"linear"}}}
      style={{backgroundImage:`url(/category-images/category-${n}.jpg)`}}/>)}
    <div className="market-hero-shade"/>
    <div className="market-hero-content">
      <h1>{title}</h1>
      <p>{lang === "ar" ? t.home.howDesc : lang === "fr" ? "Matériel de chantier, d’atelier et bien plus, partout au Maroc." : "Construction equipment, workshop tools and more across Morocco."}</p>
      <div className="market-search"><SearchBar publishHref={publishHref}/></div>
      <div className="market-trust">
        <span><ShieldCheck size={18}/>{t.home.trustId}</span>
        <span><Lock size={18}/>{t.home.trustPay}</span>
        <span><Truck size={18}/>{t.home.trustCities}</span>
      </div>
    </div>
    <button className="market-arrow prev" aria-label={lang === "ar" ? "السابق" : "Previous"} onClick={() => move(-1)}><ArrowLeft size={20}/></button>
    <button className="market-arrow next" aria-label={lang === "ar" ? "التالي" : "Next"} onClick={() => move(1)}><ArrowRight size={20}/></button>
    <div className="market-dots">{slides.map((n,i) => <button key={n} aria-label={`Slide ${n}`} aria-current={slide===i} onClick={() => setSlide(i)}/>)}</div>
  </section>;
}
export function MarketCategories() {
  const { lang } = useLang();
  const english = ["Construction", "Agriculture", "Photography & Drones", "Parties & Events", "Tools", "Transport"];
  const french = ["Construction", "Agriculture", "Photographie et drones", "Fêtes et événements", "Outils", "Transport"];
  return <section id="categories" className="local-category-offers">
    <div className="local-category-offers-inner">
      <h2>{lang==="ar"?"عروض ليك":lang==="fr"?"Offres pour vous":"Offers for you"}</h2>
      <div className="local-category-offers-grid">
        {CATEGORIES.map((c,i) => <Link key={c.slug} href={`/equipment?category=${c.slug}`} className="local-category-offer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/category-images/category-${i+1}.jpg`} alt=""/>
          <span>{lang === "en" ? english[i] : lang === "fr" ? french[i] : categoryLabel(c,lang)} <ChevronRight size={16} aria-hidden="true"/></span>
        </Link>)}
      </div>
    </div>
  </section>;
}


