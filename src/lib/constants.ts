export const px = (id: number, w = 800, h = 600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

export const HERO_PHOTO =
  "https://images.unsplash.com/photo-1669867996628-4e31d96bc98f?auto=format&fit=crop&w=1600&q=80";

export const SECONDARY_SITE_PHOTO =
  "https://images.unsplash.com/photo-1523848309072-c199db53f137?auto=format&fit=crop&w=1200&q=80";

export const COMMISSION_RATE = 0.1; // 10% platform commission
export const INSURANCE_RATE = 0.07; // 7% optional insurance

export type Category = {
  slug: string;
  name: string;
  nameFr: string;
  gradient: string;
  soft: string;
  ring: string;
  image: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: "construction",
    name: "البناء والأشغال",
    nameFr: "BTP & Chantier",
    gradient: "from-stone-200 to-stone-300",
    soft: "bg-amber-50 text-amber-800",
    ring: "ring-amber-200",
    image: "https://images.unsplash.com/photo-1669867996628-4e31d96bc98f?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "agriculture",
    name: "الفلاحة والضيعات",
    nameFr: "Agriculture",
    gradient: "from-stone-200 to-stone-300",
    soft: "bg-emerald-50 text-emerald-800",
    ring: "ring-emerald-200",
    image: "https://images.unsplash.com/photo-1761839257961-4dce65b72d99?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "photography",
    name: "التصوير والدرون",
    nameFr: "Photo & Vidéo",
    gradient: "from-stone-200 to-stone-300",
    soft: "bg-stone-100 text-stone-800",
    ring: "ring-stone-200",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "events",
    name: "الحفلات والمناسبات",
    nameFr: "Événements",
    gradient: "from-stone-200 to-stone-300",
    soft: "bg-orange-50 text-orange-800",
    ring: "ring-orange-200",
    image: "https://images.unsplash.com/photo-1675376616537-c8aa9ddc9977?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "household",
    name: "الأدوات والورش",
    nameFr: "Outillage & Bricolage",
    gradient: "from-stone-200 to-stone-300",
    soft: "bg-stone-100 text-stone-800",
    ring: "ring-stone-300",
    image: "https://plus.unsplash.com/premium_photo-1663040335693-1f10c8221d7e?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "transport",
    name: "النقل والشاحنات",
    nameFr: "Transport & Utilitaires",
    gradient: "from-stone-200 to-stone-300",
    soft: "bg-zinc-100 text-zinc-800",
    ring: "ring-zinc-300",
    image: "https://images.unsplash.com/photo-1779517225996-d5b751f80f48?auto=format&fit=crop&w=900&q=80",
  },
];

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c])
);

export const CITIES = [
  "الدار البيضاء",
  "الرباط",
  "مراكش",
  "فاس",
  "طنجة",
  "أكادير",
  "مكناس",
  "وجدة",
  "القنيطرة",
  "تطوان",
  "سلا",
  "المحمدية",
];

export const CITY_MULTIPLIERS: Record<string, number> = {
  "الدار البيضاء": 1.18,
  الرباط: 1.15,
  مراكش: 1.1,
  طنجة: 1.05,
  أكادير: 1.05,
};

export const PLANS = [
  {
    id: "free",
    name: "مجاني",
    nameFr: "Gratuit",
    price: 0,
    period: "درهم",
    periodFr: "dirham",
    tagline: "مثالي للمبتدئين",
    taglineFr: "Parfait pour débuter",
    features: ["إعلان واحد نشط", "عمولة 10% على كل عملية كراء", "تقويم أساسي للحجوزات", "دعم عبر البريد الإلكتروني"],
    featuresFr: ["1 annonce active", "10 % de commission par location", "Calendrier de réservation de base", "Assistance par e-mail"],
    cta: "الخطة الحالية",
    ctaFr: "Commencer",
    highlight: false,
  },
  {
    id: "pro",
    name: "Pro",
    nameFr: "Pro",
    price: 99,
    period: "درهم / المدينة",
    periodFr: "MAD / ville",
    tagline: "لأصحاب المعدات النشطين",
    taglineFr: "Pour propriétaires actifs",
    features: [
      "إعلانات غير محدودة",
      "عمولة مخفّضة 7%",
      "شارة Pro موثوقة",
      "إعلان مميز واحد كل شهر",
      "تقارير وتحليلات متقدمة",
    ],
    featuresFr: [
      "Annonces illimitées",
      "Commission réduite à 7%",
      "Badge Pro vérifié",
      "1 annonce mise en avant par mois",
      "Rapports et analyses avancés",
    ],
    cta: "اشترك في Pro",
    ctaFr: "Choisir Pro",
    highlight: true,
  },
  {
    id: "business",
    name: "Business",
    nameFr: "Entreprise",
    price: 299,
    period: "درهم / المدينة",
    periodFr: "MAD / ville",
    tagline: "للشركات والمؤسسات",
    taglineFr: "Pour sociétés de location",
    features: [
      "كل مزايا Pro",
      "عمولة مخفّضة 5%",
      "5 إعلانات مميزة كل شهر",
      "لوحة تحكم للفريق",
      "مدير حساب مخصص",
      "أولوية الدعم 24/7",
    ],
    featuresFr: [
      "Tous les avantages Pro",
      "Commission réduite à 5%",
      "5 annonces sponsorisées / mois",
      "Gestion multi-équipements",
      "Conseiller dédié",
      "Assistance prioritaire 24 h/24 et 7 j/7",
    ],
    cta: "اشترك في Business",
    ctaFr: "Choisir Entreprise",
    highlight: false,
  },
] as const;

export const BOOKING_STATUS_FLOW: Record<string, { label: string; classes: string; dot: string }> = {
  pending: { label: "بانتظار تأكيد المالك", classes: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500" },
  confirmed: { label: "مؤكد", classes: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-600" },
  active: { label: "جاري الاستعمال", classes: "bg-stone-100 text-stone-800 ring-stone-300", dot: "bg-zinc-700" },
  completed: { label: "مكتمل", classes: "bg-stone-100 text-stone-600 ring-stone-200", dot: "bg-stone-400" },
  cancelled: { label: "ملغى", classes: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
  declined: { label: "مرفوض", classes: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
};

export const PAYMENT_STATUS: Record<string, { label: string; classes: string }> = {
  pending: { label: "بانتظار الدفع", classes: "bg-amber-50 text-amber-800 ring-amber-200" },
  held: { label: "محتجز (ضمان)", classes: "bg-stone-100 text-stone-800 ring-stone-300" },
  paid: { label: "مدفوع", classes: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  refunded: { label: "مسترجع", classes: "bg-stone-100 text-stone-600 ring-stone-200" },
};

export const EQUIPMENT_STATUS: Record<string, { label: string; classes: string }> = {
  active: { label: "نشط", classes: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  pending: { label: "قيد المراجعة", classes: "bg-amber-50 text-amber-800 ring-amber-200" },
  rejected: { label: "مرفوض", classes: "bg-rose-50 text-rose-700 ring-rose-200" },
};
