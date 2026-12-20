"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { LangToggle } from "@/components/LanguageProvider";
import { Logo } from "@/components/Logo";

type Benefit = { icon: LucideIcon; title: string; detail: string };

export function AuthVisualLayout({
  lang,
  heroTitle,
  heroSubtitle,
  benefits,
  children,
}: {
  lang: "fr" | "ar" | "en";
  heroTitle: string;
  heroSubtitle: string;
  benefits: Benefit[];
  children: ReactNode;
}) {
  const isArabic = lang === "ar";
  return (
    <div dir="ltr" className="min-h-screen bg-[#f7f5ec] lg:grid lg:grid-cols-2">
      <aside dir={isArabic ? "rtl" : "ltr"} className="relative hidden min-h-screen overflow-hidden bg-[#14432f] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16 xl:py-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_12%,rgba(91,145,112,.28),transparent_50%),linear-gradient(145deg,#174c36,#103b2a_65%,#0e3325)]" />
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" aria-label="LocalBrico home"><Logo dark /></Link>
        </div>
        <div className="relative z-10 max-w-xl pb-44 xl:pb-48">
          <h1 className="text-4xl font-black leading-tight tracking-tight xl:text-5xl">{heroTitle}</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-emerald-50/90 xl:text-lg">{heroSubtitle}</p>
          <div className="mt-8 space-y-3">
            {benefits.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/[.09] px-4 py-3.5 shadow-sm backdrop-blur-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#f4b444]"><Icon className="h-5 w-5" strokeWidth={1.8} /></span>
                <span className="min-w-0"><span className="block text-sm font-extrabold">{title}</span><span className="mt-0.5 block text-xs leading-5 text-emerald-50/75">{detail}</span></span>
              </div>
            ))}
          </div>
        </div>
        <img src="/auth-excavator.svg" alt="" aria-hidden="true" className="pointer-events-none absolute bottom-0 start-0 w-[88%] max-w-[660px] opacity-95" />
      </aside>

      <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#f7f5ec] text-start lg:bg-white">
        <header className="relative overflow-hidden rounded-b-[28px] bg-[#14432f] px-5 pb-16 text-white lg:hidden">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center"><LangToggle dark compact /></div>
            <Link href="/" aria-label="LocalBrico home" className="absolute start-1/2 top-4 -translate-x-1/2 rtl:translate-x-1/2"><Logo dark /></Link>
            <span className="w-[82px]" aria-hidden="true" />
          </div>
          <div className="mx-auto mt-5 max-w-xl text-center">
            <h1 className="text-2xl font-black leading-tight">{heroTitle}</h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-emerald-50/85">{heroSubtitle}</p>
          </div>
        </header>

        <div className="hidden h-[72px] items-center justify-end gap-4 px-8 text-sm text-stone-500 lg:flex xl:px-12">
          <LangToggle compact />
          <a href="mailto:support@localbrico.ma" className="font-medium transition hover:text-[#14432f]">{lang === "fr" ? "Besoin d’aide ?" : lang === "ar" ? "تحتاج إلى مساعدة؟" : "Need help?"}</a>
        </div>
        <div className="mx-auto -mt-10 max-w-xl px-4 pb-7 pt-0 sm:px-8 lg:mt-0 lg:flex lg:min-h-[calc(100vh-72px)] lg:items-center lg:px-10 lg:py-10 xl:px-14">
          <div className="relative z-10 w-full -mt-1 rounded-[26px] border border-[#e7e5dc] bg-white p-5 shadow-[0_20px_50px_-28px_rgba(28,47,37,.28)] sm:rounded-[28px] sm:p-8 lg:mt-0 lg:p-9">
            {children}
          </div>
        </div>

        <section dir={isArabic ? "rtl" : "ltr"} className="mx-auto grid max-w-md grid-cols-3 gap-2 px-4 pb-1 text-center lg:hidden">
          {benefits.map(({ icon: Icon, title }) => (
            <div key={title} className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 text-[#163c2d]">
              <Icon className="h-6 w-6" strokeWidth={1.7} />
              <span className="text-[10px] font-semibold leading-tight">{title}</span>
            </div>
          ))}
        </section>
        <div className="mx-auto w-full max-w-sm px-8 pb-2 lg:hidden"><img src="/auth-excavator.svg" alt="" aria-hidden="true" className="h-[130px] w-full object-contain" /></div>
        <footer className="mx-5 border-t border-[#deded5] py-3 text-center text-xs text-stone-500 lg:hidden">{lang === "fr" ? "Besoin d’aide ?" : lang === "ar" ? "تحتاج إلى مساعدة؟" : "Need help?"} <span className="mx-1">·</span> LocalBrico © 2026</footer>
      </main>
    </div>
  );
}
