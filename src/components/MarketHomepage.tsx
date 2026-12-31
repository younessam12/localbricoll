"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, ChevronRight, Globe, Grid2X2, HardHat, HelpCircle, Lock, PartyPopper, ShieldCheck, Tractor, Truck, Wrench } from "lucide-react";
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
  return <header className="market-header">
    <div className="market-language"><div className="market-header-inner">
      <span>{ar ? "LocalBrico المغرب" : "LocalBrico Maroc"}</span>
      <div><button onClick={() => setLang("fr")}>Français</button><span> / </span><button onClick={() => setLang("ar")}>العربية</button></div>
    </div></div>
    <div className="market-header-inner market-main-nav">
      <Link href="/" aria-label="LocalBrico"><Logo/></Link>
      <nav className="market-actions">
        <button className="market-lang-switch" onClick={() => setLang(lang === "fr" ? "ar" : "fr")}><Globe size={18}/> {ar ? "العربية" : fr ? "FR" : "EN"} · MAD</button>
        <Link href="/#how"><HelpCircle size={17}/> {ar ? "المساعدة" : fr ? "Aide" : "Help"}</Link>
        <Link href={signedIn ? "/dashboard" : "/auth/register"}>{signedIn ? (ar ? "حسابي" : fr ? "Mon compte" : "My account") : (ar ? "سجل" : fr ? "S’inscrire" : "Sign up")}</Link>
        {!signedIn && <Link className="market-login" href="/auth/login">{ar ? "دخول" : fr ? "Connexion" : "Log in"}</Link>}
      </nav>
    </div>
    <nav className="market-header-categories"><div className="market-header-inner">
      {CATEGORIES.map(c => <Link key={c.slug} href={`/equipment?category=${c.slug}`}>{categoryLabel(c,lang)}</Link>)}
    </div></nav>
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
  const {lang} = useLang();
  return <section id="categories" className="market-categories">
    <div className="market-width">
      <div className="market-category-nav">
        {[...CATEGORIES,{slug:"",name:"",nameFr:"",gradient:"",soft:"",ring:"",image:""}].map((c,i) => {
          const Icon=c.slug ? icons[i] : Grid2X2;
          const label=c.slug ? categoryLabel(c,lang) : lang==="ar"?"شوف الكل":lang==="fr"?"Tout voir":"View all";
          return <motion.div key={c.slug} initial={false} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.04}}>
            <Link href={c.slug?`/equipment?category=${c.slug}`:"/equipment"} className="market-category-link" style={{"--icon-color":colors[i]||"#e85b12"} as React.CSSProperties}>
              <Icon size={32} strokeWidth={2.2}/><span>{label}</span>
            </Link>
          </motion.div>;
        })}
      </div>
      <h2>{lang==="ar"?"عروض ليك":lang==="fr"?"Offres pour vous":"Offers for you"}</h2>
      <div className="market-offers">
        {CATEGORIES.slice(0,3).map((c,i) => <Link key={c.slug} href={`/equipment?category=${c.slug}`} className="market-offer" style={{"--offer-color":["#b8490c","#176447","#6541a5"][i]} as React.CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/category-images/category-${i+1}.jpg`} alt=""/>
          <span>{categoryLabel(c,lang)} <ChevronRight size={18}/></span>
        </Link>)}
      </div>
    </div>
  </section>;
}

