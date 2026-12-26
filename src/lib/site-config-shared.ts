export type SiteLanguageCopy = { fr: string; ar: string; en: string };
export type PromoBannerCopy = { label: string; title: string; subtitle: string; buttonText: string };
export type PromoBanner = {
  id: string;
  copy: Record<"fr" | "ar" | "en", PromoBannerCopy>;
  buttonLink: string;
  backgroundColor: string;
  imageUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  active: boolean;
  order: number;
};

export type PlanPrices = { "1": number; "3": number; "6": number; "12": number };

export const DEFAULT_PROMO_BANNER: PromoBanner = {
  id: "localbrico-equipment-arrivals",
  copy: {
    fr: { label: "Nouveautés", title: "Matériel juste arrivé", subtitle: "Chaque semaine au Maroc", buttonText: "Découvrir" },
    ar: { label: "جديد", title: "معدات جديدة وصلت", subtitle: "كل أسبوع في المغرب", buttonText: "اكتشف" },
    en: { label: "New arrivals", title: "Fresh equipment just arrived", subtitle: "Every week across Morocco", buttonText: "Discover" },
  },
  buttonLink: "/equipment?sort=newest",
  backgroundColor: "#14432f",
  imageUrl: "/banner-equipment.jpg",
  startsAt: null,
  endsAt: null,
  active: true,
  order: 0,
};

export type SiteConfigData = {
  siteName: string;
  tagline: string;
  logoUrl: string | null;
  heroPhotoUrl: string | null;
  contactPhone: string;
  contactEmail: string;
  contactCity: string;
  announcementText: string | null;
  announcementLink: string;
  announcementEndsAt: string | null;
  announcementEnabled: boolean;
  announcementTranslations: Partial<SiteLanguageCopy>;
  promoBanners: PromoBanner[];
  promoBannersConfigured: boolean;
  planPrices: PlanPrices;
};

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  siteName: "LocalBrico",
  tagline: "MATÉRIEL & BRICOLAGE",
  logoUrl: null,
  heroPhotoUrl: null,
  contactPhone: "+212 522 00 00 00",
  contactEmail: "support@localbrico.ma",
  contactCity: "الدار البيضاء، المغرب",
  announcementText: null,
  announcementLink: "/equipment",
  announcementEndsAt: null,
  announcementEnabled: false,
  announcementTranslations: {},
  promoBanners: [DEFAULT_PROMO_BANNER],
  promoBannersConfigured: false,
  planPrices: { "1": 99, "3": 249, "6": 449, "12": 799 },
};
