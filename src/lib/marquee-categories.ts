import type { Lang } from "@/lib/i18n";

export const marqueeCategories = [
  { slug: "construction", names: { en: "Construction and Works", fr: "Construction et travaux", ar: "البناء والأشغال" } },
  { slug: "agriculture", names: { en: "Agriculture and Farms", fr: "Agriculture et fermes", ar: "الفلاحة والضيعات" } },
  { slug: "photography", names: { en: "Photography and Drones", fr: "Photographie et drones", ar: "التصوير والدرون" } },
  { slug: "events", names: { en: "Parties and Events", fr: "Fêtes et événements", ar: "الحفلات والمناسبات" } },
  { slug: "household", names: { en: "Tools and Workshops", fr: "Outils et ateliers", ar: "الأدوات والورش" } },
  { slug: "transport", names: { en: "Transport and Trucks", fr: "Transport et camions", ar: "النقل والشاحنات" } },
] as const;

export function marqueePhoto(category: string, index: number) {
  return `/marquee-photos/${category}-${index + 1}.webp`;
}

export function marqueeTitle(lang: Lang) {
  return { en: "What do you want to rent today?", fr: "Que souhaitez-vous louer aujourd’hui ?", ar: "شنو بغيتي تكري اليوم؟" }[lang];
}
