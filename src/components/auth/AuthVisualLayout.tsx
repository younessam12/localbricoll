"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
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
    <div dir="ltr" className="min-h-screen bg-[#f7f5ec] lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside dir={isArabic ? "rtl" : "ltr"} className="relative hidden min-h-screen overflow-hidden bg-[#14432f] px-10 py-10 text-white lg:flex lg:flex-col xl:px-16 xl:py-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_8%,rgba(244,180,68,.20),transparent_34%),radial-gradient(ellipse_at_18%_18%,rgba(91,145,112,.35),transparent_52%),linear-gradient(150deg,#1a523a_0%,#123f2c_55%,#0c3021_100%)]" />
        <div className="pointer-events-none absolute -end-24 top-1/3 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -end-10 top-1/3 h-72 w-72 rounded-full border border-white/[.07]" />

        <div className="relative z-10">
          <Link href="/" aria-label="LocalBrico home" className="inline-flex"><Logo dark /></Link>
        </div>

        <div className="relative z-10 my-auto max-w-xl py-14">
          <span className="mb-5 block h-1.5 w-14 rounded-full bg-[#f4b444]" />
          <h1 className="text-4xl font-black leading-[1.12] tracking-tight xl:text-[52px]">{heroTitle}</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-emerald-50/90 xl:text-lg xl:leading-8">{heroSubtitle}</p>

          <div className="mt-9 space-y-3">
            {benefits.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[.08] px-4 py-4 text-start shadow-[0_14px_30px_-20px_rgba(0,0,0,.7)] backdrop-blur-sm transition hover:border-white/25 hover:bg-white/[.12]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f4b444]/15 text-[#f4b444] ring-1 ring-[#f4b444]/25">
                  <Icon className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-extrabold leading-5">{title}</span>
                  <span className="mt-1 block text-[13px] leading-5 text-emerald-50/75">{detail}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <img src="/auth-excavator.svg" alt="" aria-hidden="true" className="pointer-events-none absolute bottom-0 start-0 w-[82%] max-w-[620px] opacity-95" />
      </aside>

      <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#f7f5ec] text-start lg:bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf5_100%)]">
        <header className="relative overflow-hidden rounded-b-[30px] bg-[#14432f] px-5 pb-16 text-white lg:hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_0%,rgba(244,180,68,.22),transparent_38%),linear-gradient(150deg,#1a523a,#0e3526)]" />
          <div className="relative flex h-16 items-center justify-center">
            <Link href="/" aria-label="LocalBrico home"><Logo dark /></Link>
          </div>
          <div className="relative mx-auto mt-4 max-w-xl text-center">
            <h1 className="text-2xl font-black leading-tight">{heroTitle}</h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-emerald-50/85">{heroSubtitle}</p>
          </div>
        </header>

        <div className="hidden h-[72px] items-center justify-end px-8 text-sm text-stone-500 lg:flex xl:px-12">
          <a href="mailto:support@localbrico.ma" className="font-semibold transition hover:text-[#14432f]">{lang === "fr" ? "Besoin d’aide ?" : lang === "ar" ? "تحتاج إلى مساعدة؟" : "Need help?"}</a>
        </div>

        <div className="mx-auto -mt-10 max-w-xl px-4 pb-7 sm:px-8 lg:mt-0 lg:flex lg:min-h-[calc(100vh-72px)] lg:items-center lg:px-10 lg:py-8 xl:px-14">
          <div className="relative z-10 w-full rounded-[26px] border border-[#e7e5dc] bg-white p-5 shadow-[0_24px_55px_-28px_rgba(28,47,37,.35)] sm:rounded-[28px] sm:p-8 lg:p-9">
            {children}
          </div>
        </div>

        <section dir={isArabic ? "rtl" : "ltr"} className="mx-auto grid max-w-md grid-cols-3 gap-2 px-4 pb-1 text-center lg:hidden">
          {benefits.map(({ icon: Icon, title }) => (
            <div key={title} className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#e3e0d2] bg-white/70 px-1 text-[#163c2d]">
              <Icon className="h-6 w-6 text-[#c97a25]" strokeWidth={1.7} />
              <span className="text-[10px] font-bold leading-tight">{title}</span>
            </div>
          ))}
        </section>
        <div className="mx-auto w-full max-w-sm px-8 pb-2 lg:hidden"><img src="/auth-excavator.svg" alt="" aria-hidden="true" className="h-[130px] w-full object-contain" /></div>
        <footer className="mx-5 border-t border-[#deded5] py-3 text-center text-xs text-stone-500 lg:hidden">{lang === "fr" ? "Besoin d’aide ?" : lang === "ar" ? "تحتاج إلى مساعدة؟" : "Need help?"} <span className="mx-1">·</span> LocalBrico © 2026</footer>
      </main>
    </div>
  );
}