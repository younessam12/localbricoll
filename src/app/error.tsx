"use client";

import { useLang } from "@/components/LanguageProvider";
import Link from "next/link";

export default function PageError({ reset }: { error: Error; reset: () => void }) {
  const { lang } = useLang();
  const words = {
    fr: ["La page n’a pas pu s’afficher.", "Réessayer", "Retour à l’accueil"],
    ar: ["ما قدرناش نعرضو الصفحة.", "عاود المحاولة", "الرجوع للرئيسية"],
    en: ["The page could not be displayed.", "Try again", "Back to home"],
  }[lang];
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-4 px-5 py-12 text-center">
      <h1 className="text-[#14432f]">{words[0]}</h1>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="rounded-xl bg-[#14432f] px-5 py-3 font-bold text-white">{words[1]}</button>
        <Link href="/" className="rounded-xl border border-[#14432f] px-5 py-3 font-bold text-[#14432f]">{words[2]}</Link>
      </div>
    </main>
  );
}
