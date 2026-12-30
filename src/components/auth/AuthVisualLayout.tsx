"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/components/Logo";

type Benefit = { icon: LucideIcon; title: string; detail: string };

export function AuthVisualLayout({ lang, heroTitle, heroSubtitle, benefits, children }: {
  lang: "fr" | "ar" | "en";
  heroTitle: string;
  heroSubtitle: string;
  benefits: Benefit[];
  children: ReactNode;
}) {
  const direction = lang === "ar" ? "rtl" : "ltr";
  return (
    <div className="auth-layout min-h-screen bg-white lg:grid lg:grid-cols-2" dir="ltr">
      <aside dir={direction} className="auth-aside hidden border-e border-stone-200 px-10 py-10 lg:flex lg:flex-col xl:px-16">
        <Link href="/" aria-label="LocalBrico home" className="inline-flex self-start"><Logo /></Link>
        <div className="my-auto max-w-xl py-12">
          <span className="mb-5 block h-1 w-14 rounded-full bg-orange-600" />
          <h1 className="text-4xl font-black xl:text-5xl">{heroTitle}</h1>
          <p className="mt-4 max-w-lg text-base text-stone-600">{heroSubtitle}</p>
          <div className="mt-8 space-y-5">
            {benefits.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="flex items-center gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700"><Icon size={21} strokeWidth={1.8}/></span>
                <span><span className="block font-bold">{title}</span><span className="block text-sm text-stone-600">{detail}</span></span>
              </div>
            ))}
          </div>
          <Image src="/auth-excavator.svg" alt="" aria-hidden="true" width={600} height={144} className="mt-8 h-36 w-full object-contain"/>
        </div>
      </aside>
      <main dir={direction} className="auth-form-area min-h-screen bg-white text-start">
        <header className="border-b border-stone-200 px-5 py-4 lg:hidden">
          <Link href="/" aria-label="LocalBrico home" className="inline-flex"><Logo /></Link>
          <div className="mt-5">
            <h1 className="text-2xl font-black">{heroTitle}</h1>
            <p className="mt-1 text-sm text-stone-600">{heroSubtitle}</p>
          </div>
        </header>
        <div className="mx-auto max-w-2xl px-5 py-7 sm:px-8 lg:flex lg:min-h-screen lg:items-center lg:px-10 xl:px-14">
          <div className="w-full rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">{children}</div>
        </div>
        <section dir={direction} className="mx-auto grid max-w-md gap-3 px-5 pb-5 lg:hidden">
          {benefits.map(({ icon: Icon, title }) => <div key={title} className="flex items-center gap-2 text-sm font-bold"><Icon size={18} className="text-orange-700"/>{title}</div>)}
        </section>
        <footer className="mx-5 border-t border-stone-200 py-3 text-center text-xs text-stone-500 lg:hidden">{lang === "fr" ? "Besoin d’aide ?" : lang === "ar" ? "تحتاج إلى مساعدة؟" : "Need help?"} <span className="mx-1">·</span> LocalBrico © 2026</footer>
      </main>
    </div>
  );
}
