import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SiteConfigProvider } from "@/components/SiteConfigProvider";
import { getSiteConfig } from "@/lib/site-config";
import "./globals.css";
import "./bubble-buttons.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteConfig();
  return {
      title: `${cfg.siteName} | كراء المعدات والآلات في المغرب`,
    description: "منصة مغربية موثوقة لكراء المعدات والآلات والأدوات والمركبات في مختلف مدن المغرب.",
    keywords: ["كراء المعدات", "كراء الآلات بالمغرب", cfg.siteName, "معدات الورش", "معدات فلاحية"],
    icons: {
      icon: "/icon.png",
      apple: "/icon.png",
    },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const siteConfig = await getSiteConfig();
  return (
    <html dir="rtl" lang="ar" data-scroll-behavior="smooth">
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
          <LanguageProvider>{children}</LanguageProvider>
        </SiteConfigProvider>
      </body>
    </html>
  );
}
