import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SiteConfigProvider } from "@/components/SiteConfigProvider";
import { getServerLang } from "@/lib/i18n-server";
import { getSiteConfig } from "@/lib/site-config";
import "./globals.css";
import "./bubble-buttons.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteConfig();
  return {
    title: `${cfg.siteName} — Location de matériel & équipements | كراء المعدات بالمغرب`,
    description:
      "Louez des engins de chantier, outils, camions et matériel partout au Maroc entre particuliers et professionnels vérifiés.",
    keywords: ["location matériel Maroc", "كراء المعدات", cfg.siteName, "chantier", "outillage"],
    icons: {
      icon: "/icon.png",
      apple: "/icon.png",
    },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [lang, siteConfig] = await Promise.all([getServerLang(), getSiteConfig()]);
  return (
    <html dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Tajawal:wght@400;500;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white text-zinc-900">
        <SiteConfigProvider initialConfig={siteConfig}>
          <LanguageProvider initialLang={lang}>{children}</LanguageProvider>
        </SiteConfigProvider>
      </body>
    </html>
  );
}
