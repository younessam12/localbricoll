"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Play, Search, ShieldCheck } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { categoryLabel } from "@/lib/i18n";
import { useLang } from "./LanguageProvider";
import { SearchBar } from "./SearchBar";
import "./local-orbit.css";

const panels = [
  [-55, 34, -30, 84, 0], [0, 32, 75, 78, 1], [55, 34, 5, 78, 2],
  [115, 32, 95, 76, 3], [175, 32, 35, 80, 4], [235, 32, 100, 78, 5],
];

export function LocalOrbitHero({ publishHref, avatars }: { publishHref: string; avatars: string[] }) {
  const { lang } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const [videoInfo, setVideoInfo] = useState(false);
  const fr = lang === "fr", ar = lang === "ar";
  const title = ar ? ["كري المعدات،", "لمشاريعك الكبيرة."] : fr ? ["Louez le matériel,", "pour vos grands projets."] : ["Rent the equipment,", "for your biggest projects."];
  const subtitle = ar ? "كري المعدات اللي محتاج قريب منك فالمغرب." : fr ? "Louez facilement le matériel dont vous avez besoin, près de chez vous au Maroc." : "Rent the equipment you need, close to you in Morocco.";
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const resize = () => el.style.setProperty("--orbit-scale", String(Math.min(1, el.clientWidth / (el.clientWidth < 640 ? 760 : 1080))));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, angle = 0;
    const el = spin.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const render = (now: number) => {
      if (last && !reduced.matches && !document.hidden) angle += Math.min(now - last, 50) * 360 / 46000;
      last = now;
      el.style.transform = `rotateY(${angle}deg)`;
      items.forEach((item, i) => item.classList.toggle("orbit-back", Math.cos((panels[i][0] + angle) * Math.PI / 180) < 0));
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <section className="local-orbit">
    <div className="local-orbit-heading">
      <h1>{title[0]}<em>{title[1]}</em></h1>
      <p>{subtitle}</p>
      <div className="local-orbit-actions">
        <a href="#orbit-search" className="local-orbit-primary">{ar ? "قلب على معدة" : fr ? "Chercher un matériel" : "Find equipment"} <ArrowRight size={18}/></a>
        <button type="button" onClick={() => setVideoInfo(!videoInfo)} className="local-orbit-secondary"><Play size={15}/>{ar ? "شوف الفيديو" : fr ? "Voir la vidéo" : "Watch the video"}</button>
      </div>
      {videoInfo && <div className="local-orbit-dialog" role="dialog" aria-modal="true" aria-label={fr ? "Vidéo LocalBrico" : "LocalBrico video"} onClick={() => setVideoInfo(false)}>
        <div onClick={e => e.stopPropagation()}>
          <button type="button" autoFocus onClick={() => setVideoInfo(false)}>{ar ? "إغلاق" : fr ? "Fermer" : "Close"} ×</button>
          <video controls autoPlay playsInline src="/videos/localbrico-hero.mp4" />
        </div>
      </div>}
    </div>
    <div className="local-orbit-note"><span><Search size={18}/></span><strong>{ar ? "حقق مشاريعك" : fr ? "Vos projets prennent vie" : "Turn projects into reality"}</strong><small>{ar ? "معدات قريبة منك" : fr ? "Du matériel près de chez vous." : "Equipment close to you."}</small></div>
    <div className="local-orbit-trust"><div>{avatars.length ? <span className="local-orbit-avatars">{avatars.slice(0, 3).map((src, i) => <img src={src} alt="" key={i}/>)}</span> : <><ShieldCheck size={24}/><BadgeCheck size={20}/></>}</div><strong>{ar ? "مستخدمون موثقون" : fr ? "Des utilisateurs vérifiés" : "Verified users"}</strong><small>{ar ? "في 12 مدينة مغربية" : fr ? "dans 12 villes marocaines" : "in 12 Moroccan cities"}</small></div>
    <svg className="local-orbit-connectors" viewBox="0 0 1120 440" preserveAspectRatio="none" aria-hidden="true">
      <path d="M90 0 C90 100 135 170 320 205 M1030 80 C1030 165 975 210 800 235" />
    </svg>
    <div id="orbit-search" className="local-orbit-search"><SearchBar variant="compact" publishHref={publishHref}/></div>
    <div className="local-orbit-viewport" ref={root}>
      <div className="local-orbit-stage">
        <div className="local-orbit-scene">
          <img className="local-orbit-person" src="/worker-portrait.webp" alt="" />
          <div className="local-orbit-ring"><div className="local-orbit-track"/><div className="local-orbit-spin" ref={spin}>
            {panels.map(([phi, arc, y, height, category], index) => {
              const radius = 320, radians = Math.PI / 180, n = Math.ceil(arc / 4), d = arc / n;
              const width = radius * arc * radians, slice = width / n, chord = 2 * radius * Math.sin(d * radians / 2) + 1;
              const c = CATEGORIES[category];
              return <div className="local-orbit-panel" key={index}>
                {Array.from({ length: n }, (_, i) => <div className="local-orbit-slice" key={i} style={{ width: chord, height, left: -chord / 2, top: y - height / 2, transform: `rotateY(${phi - arc / 2 + d * (i + .5)}deg) translateZ(${radius * Math.cos(d * radians / 2)}px)` }}>
                  <div className="local-orbit-card" style={{ width, height, left: -(i * slice) - (chord - slice) / 2 }}>
                    <img src={`/category-images/category-${category + 1}.jpg`} alt=""/>
                    <b>{categoryLabel(c, lang)}</b>
                  </div>
                </div>)}
              </div>;
            })}
          </div></div>
        </div>
      </div>
    </div>
  </section>;
}
