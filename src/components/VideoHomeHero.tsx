"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Lock, Truck } from "lucide-react";
import { useLang } from "./LanguageProvider";
import { SearchBar } from "./SearchBar";

export function VideoHomeHero({ publishHref, stats }: { publishHref: string; stats: number[] }) {
  const { lang, t } = useLang();
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = video.current;
    if (!element || !section.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const update = () => {
      if (visible && !motion.matches && !document.hidden) {
        void element.play().catch(() => setReady(false));
      } else element.pause();
    };
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); });
    observer.observe(section.current);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => { observer.disconnect(); motion.removeEventListener("change", update); document.removeEventListener("visibilitychange", update); element.pause(); };
  }, []);
  const title = lang === "ar" ? "كري المعدات اللي محتاج، قريب منك" : lang === "fr" ? "Louez le matériel qu'il vous faut, près de chez vous" : "Rent the equipment you need, near you";
  const labels = [t.home.statsEquipment, t.home.statsCities, t.home.statsBookings, t.home.statsMembers];
  return <section ref={section} className="video-home-hero">
    <div className="video-home-poster" aria-hidden="true" />
    <video ref={video} autoPlay muted loop playsInline preload="auto" poster="/videos/localbrico-hero-poster.jpg"
      aria-hidden="true" className={ready && !failed ? "is-playing" : ""}
      onPlaying={() => setReady(true)} onError={() => { setFailed(true); setReady(false); }}>
      <source src="/videos/localbrico-hero.mp4" type="video/mp4" />
    </video>
    <div className="video-home-shade" aria-hidden="true" />
    <div className="video-home-content">
      <h1>{title}</h1>
      <div id="search" className="market-search"><SearchBar publishHref={publishHref} /></div>
      <div className="market-trust">
        <span><ShieldCheck size={18}/>{t.home.trustId}</span>
        <span><Lock size={18}/>{t.home.trustPay}</span>
        <span><Truck size={18}/>{t.home.trustCities}</span>
      </div>
      <div className="video-home-stats">{stats.map((value, i) => <div key={labels[i]}><strong>{value.toLocaleString(lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-MA" : "en-US")}</strong><span>{labels[i]}</span></div>)}</div>
    </div>
  </section>;
}
