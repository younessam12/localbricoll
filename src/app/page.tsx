import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Camera,
  CheckCircle2,
  CreditCard,
  HardHat,
  FileText,
  IdCard,
  Lock,
  PackageCheck,
  PartyPopper,
  Search,
  ShieldCheck,
  Star,
  Tractor,
  Truck,
  Wrench,
} from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { SearchBar } from "@/components/SearchBar";
import { PromotionalCarousel } from "@/components/PromotionalCarousel";
import { CategoryChips } from "@/components/CategoryChips";
import { EquipmentPagination } from "@/components/equipment/EquipmentPagination";
import { Suspense } from "react";
import { EquipmentCard } from "@/components/EquipmentCard";
import { Avatar } from "@/components/Media";
import { Reveal, AnimatedCounter } from "@/components/Motion";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/constants";
import { getListings, getFavoriteIds, getListingCount } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { getSiteConfig } from "@/lib/site-config";
import { categoryLabel, copy, cityLabel } from "@/lib/i18n";
import { timeAgo } from "@/lib/utils";
import { db } from "@/db";
import { reviews, equipment, users, bookings } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "";
  const total = await getListingCount({ category });
  const pages = Math.max(1, Math.ceil(total / 12));
  const page = Math.min(pages, Math.max(1, Number.parseInt(String(params.page ?? "1"), 10) || 1));
  const safeDb = async <T,>(label: string, query: Promise<T>, fallback: T): Promise<T> => {
    try { return await query; } catch { console.error(`Homepage ${label} query failed`); return fallback; }
  };
  const [lang, user, siteConfig, listings, latestReviews, catCounts, totals] = await Promise.all([
    getServerLang(),
    getCurrentUser(),
    getSiteConfig(),
    getListings({ category, limit: 12, offset: (page - 1) * 12, sort: "newest" }),
    safeDb("reviews", db.query.reviews.findMany({
      with: { renter: true, equipment: true },
      orderBy: [desc(reviews.createdAt)],
      limit: 30,
    }), []),
    safeDb("category counts", db
      .select({ category: equipment.category, n: sql<number>`count(*)::int` })
      .from(equipment)
      .where(eq(equipment.status, "active"))
      .groupBy(equipment.category), []),
    safeDb("summary", Promise.all([
      db.select({ n: sql<number>`count(*)::int` }).from(equipment).where(eq(equipment.status, "active")),
      db.select({ n: sql<number>`count(*)::int` }).from(bookings).where(eq(bookings.status, "completed")),
      db.select({ n: sql<number>`count(*)::int` }).from(users),
    ]), [[{ n: 0 }], [{ n: 0 }], [{ n: 0 }]]),
  ]);

  const t = copy[lang];
  const isFr = lang === "fr";
  const isEn = lang === "en";
  const favSet = user ? await getFavoriteIds(user.id) : new Set<string>();
  const countMap = new Map(catCounts.map((c) => [c.category, c.n]));
  const dbTestimonials = latestReviews.filter((r) => r.rating >= 4).slice(0, 3);
  const [listCount, bookingCount, userCount] = totals.map((r) => r[0]?.n ?? 0);

  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;
  const categoryIcons = {
    construction: HardHat,
    agriculture: Tractor,
    photography: Camera,
    events: PartyPopper,
    household: Wrench,
    transport: Truck,
  };
  const categoryDescriptions: Record<string, Record<typeof lang, string>> = {
    construction: { en: "Machinery and site essentials", fr: "Machines et matériel de chantier", ar: "معدات وآليات الورش" },
    agriculture: { en: "Tractors and farm equipment", fr: "Tracteurs et matériel agricole", ar: "جرارات ومعدات فلاحية" },
    photography: { en: "Cameras and production gear", fr: "Caméras et matériel audiovisuel", ar: "كاميرات ومعدات التصوير" },
    events: { en: "Event and party essentials", fr: "Matériel pour vos événements", ar: "معدات الحفلات والمناسبات" },
    household: { en: "Tools for work and repairs", fr: "Outillage pro et bricolage", ar: "أدوات الورش والإصلاح" },
    transport: { en: "Vans, trucks and trailers", fr: "Utilitaires et camions", ar: "شاحنات ومركبات النقل" },
  };
  const packageCards = [
    {
      id: "free",
      name: isEn ? "Free" : isFr ? "Gratuit" : "مجاني",
      desc: isEn ? "Ideal for beginners" : isFr ? "Idéal pour débuter" : "مثالي للمبتدئين",
      price: "0",
      unit: isEn ? "MAD" : isFr ? "MAD" : "درهم",
      features: isEn
        ? ["One active ad", "10% commission on every rental", "Basic booking calendar", "Email support"]
        : isFr
          ? ["Une annonce active", "10 % de commission par location", "Calendrier de réservation de base", "Support par email"]
          : ["إعلان واحد نشط", "عمولة 10% على كل عملية كراء", "تقويم أساسي للحجوزات", "دعم عبر البريد الإلكتروني"],
      link: "/auth/register",
      highlight: false,
    },
    {
      id: "pro",
      name: "Pro",
      desc: isEn ? "For active equipment owners" : isFr ? "Pour les propriétaires actifs" : "لأصحاب المعدات النشطين",
      price: "99",
      unit: isEn ? "MAD / City" : isFr ? "MAD / ville" : "درهم / المدينة",
      features: isEn
        ? ["Unlimited ads", "7% reduced commission", "Reliable Pro badge", "One featured ad each month", "Advanced reports and analytics"]
        : isFr
          ? ["Annonces illimitées", "Commission réduite à 7%", "Badge Pro vérifié", "Une annonce mise en avant par mois", "Rapports et analyses avancés"]
          : ["إعلانات غير محدودة", "عمولة مخفّضة 7%", "شارة Pro موثوقة", "إعلان مميز واحد كل شهر", "تقارير وتحليلات متقدمة"],
      link: "/pricing?plan=1",
      highlight: true,
    },
    {
      id: "business",
      name: isEn ? "Business" : isFr ? "Entreprise" : "Business",
      desc: isEn ? "For companies and institutions" : isFr ? "Pour les entreprises et institutions" : "للشركات والمؤسسات",
      price: "299",
      unit: isEn ? "MAD / City" : isFr ? "MAD / ville" : "درهم / المدينة",
      features: isEn
        ? ["All Pro benefits", "5% reduced commission", "5 featured ads each month", "Team control panel", "Dedicated account manager", "24/7 priority support"]
        : isFr
          ? ["Tous les avantages Pro", "Commission réduite à 5%", "5 annonces mises en avant par mois", "Panneau de contrôle équipe", "Gestionnaire de compte dédié", "Support prioritaire 24/7"]
          : ["كل مزايا Pro", "عمولة مخفّضة 5%", "5 إعلانات مميزة كل شهر", "لوحة تحكم للفريق", "مدير حساب مخصص", "دعم أولوي 24/7"],
      link: "/pricing?plan=1",
      highlight: false,
    },
  ];

  return (
    <SiteShell>
      <PromotionalCarousel banners={siteConfig.promoBanners} lang={lang} />

      <section id="search" className="scroll-mt-36 bg-white px-3 pb-8 pt-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-[24px] border border-stone-200 bg-white p-2 shadow-[0_18px_55px_-26px_rgba(15,60,37,.35)] sm:p-3">
            <SearchBar />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <Link href="/equipment" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#14432f] px-4 text-xs font-extrabold text-white transition hover:bg-[#103826] sm:text-sm">
                <Search className="h-4 w-4" /> {t.home.viewAll}
              </Link>
              <Link href={user ? "/dashboard/equipment/new" : "/auth/register"} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 bg-orange-50 px-4 text-xs font-bold text-[#744115] transition hover:bg-orange-100 sm:text-sm">
                <PackageCheck className="h-4 w-4" /> {t.home.ctaBtn}
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold text-stone-600 sm:text-xs">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-[#21834f]" />{t.home.trustId}</span>
              <span className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4 text-[#21834f]" />{t.home.trustPay}</span>
              <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-[#21834f]" />{t.home.trustCities}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Clean Stats Strip with Animated Counters ───────────── */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-stone-200 px-4 py-7 sm:grid-cols-4 sm:divide-x sm:px-6 lg:px-8">
          {[
            { value: listCount, suffix: listCount > 0 ? "+" : "", label: t.home.statsEquipment },
            { value: 12, suffix: "", label: t.home.statsCities },
            { value: bookingCount, suffix: bookingCount > 0 ? "+" : "", label: t.home.statsBookings },
            { value: userCount, suffix: userCount > 0 ? "+" : "", label: t.home.statsMembers },
          ].map((s) => (
            <div key={s.label} className="px-3 py-2 text-center">
              <p className="text-2xl font-black text-[#14432f] sm:text-3xl">
                <AnimatedCounter value={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-1 text-xs font-bold text-stone-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────── Equipment categories ───────────── */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-20 bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-[#dce9e0] bg-[#f7faf8] px-4 py-1.5 text-xs font-black text-[#5c8b6d]">
              {isFr ? "Catégories" : isEn ? "Categories" : "التصنيفات"}
            </span>
            <h2 className="mt-4 text-3xl font-black text-[#183b2a] sm:text-5xl">
              {isFr ? "Choisissez votre type d’équipement" : isEn ? "Choose equipment type" : "اختر نوع المعدات"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-500 sm:text-base">
              {isFr
                ? "Matériel de transport, d’atelier, de chantier, d’agriculture, d’événement et de production"
                : isEn
                  ? "Transport, workshop, construction, agriculture, event and production equipment"
                  : "معدات الورش، الفلاحة، النقل، الحفلات والأدوات المهنية"}
            </p>
          </div>
        </Reveal>
        <div className="mt-8 grid grid-cols-3 gap-x-2 gap-y-6 sm:mt-10 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6 lg:gap-x-6">
          {CATEGORIES.map((c, idx) => (
            <Reveal key={c.slug} delay={idx * 50}>
              <Link
                href={`/equipment?category=${c.slug}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="rounded-full border-2 border-[#dfeae2] p-1.5 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-[#bcd1c2]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.image}
                    alt={categoryLabel(c, lang)}
                    className="h-20 w-20 rounded-full object-cover sm:h-28 sm:w-28 lg:h-32 lg:w-32"
                  />
                </div>
                <div className="mt-3 min-w-0">
                  <p className="min-h-10 text-xs font-extrabold leading-5 text-zinc-900 transition group-hover:text-[#14432f] sm:min-h-12 sm:text-sm lg:text-base">
                    {categoryLabel(c, lang)}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-stone-500 sm:text-xs">
                    {(countMap.get(c.slug) ?? 0) > 0
                      ? `${countMap.get(c.slug)} ${t.home.catCountUnit}`
                      : isFr
                        ? "Bientôt"
                        : isEn
                          ? "Soon"
                          : "قريباً"}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── Featured Equipment ───────────── */}
      <section id="featured" className="scroll-mt-36 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div id="new-arrivals" className="scroll-mt-36" />
          <div className="mb-4 flex flex-col gap-3">
            <h2 className="text-xl font-black text-[#14432f] sm:text-3xl">{lang === "ar" ? "اكتشف المعدات المتاحة" : lang === "fr" ? "Découvrez le matériel disponible" : "Discover available equipment"}</h2>
            <Suspense><CategoryChips home /></Suspense>
          </div>

          {listings.length === 0 ? (
            <Reveal delay={80}>
              <div className="mt-8 flex flex-col gap-7 rounded-2xl border border-stone-200 bg-[#f7faf8] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl">
                  <p className="text-lg font-extrabold text-zinc-900">{t.home.emptyOwnerTitle}</p>
                  <p className="mt-2 text-sm leading-6 text-stone-600">{t.home.emptyOwnerDesc}</p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                    {t.home.emptyOwnerBenefits.map((benefit) => (
                      <span key={benefit} className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600">
                        <CheckCircle2 className="h-4 w-4 text-[#18583c]" strokeWidth={1.8} /> {benefit}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  href={user ? "/dashboard/equipment/new" : "/auth/register"}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#18583c] px-6 py-3 text-sm font-extrabold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#14432f] hover:shadow-lg"
                >
                  <PackageCheck className="h-4 w-4" /> {t.home.emptyOwnerButton}
                </Link>
              </div>
            </Reveal>
          ) : (
            <>
              <div id="equipment-grid" className="grid grid-cols-3 gap-2 lg:grid-cols-4 lg:gap-4">
                {listings.map(item => <EquipmentCard key={item.id} item={item} favorite={favSet.has(item.id)} />)}
              </div>
              <Suspense><EquipmentPagination currentPage={page} totalPages={pages} home /></Suspense>
            </>
          )}

          <div className="mt-8 text-center">
            <Link
              href="/equipment"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#18583c] px-6 py-2.5 text-sm font-black text-[#18583c] transition hover:bg-[#edf4ef]"
            >
              {t.home.viewAll}
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────── How it Works (3 Simple Steps) ───────────── */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-20 bg-white px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <SectionTitle eyebrow={t.home.howEyebrow} title={t.home.howTitle} desc={t.home.howDesc} />
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {t.home.steps.map((s, idx) => (
            <Reveal key={s.num} delay={idx * 80}>
              <div className="h-full rounded-2xl border border-stone-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-stone-300 hover:shadow-lg">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ef] text-[#18583c]">
                  {idx === 0 ? <Search className="h-5 w-5" /> : idx === 1 ? <BadgeCheck className="h-5 w-5" /> : <CreditCard className="h-5 w-5" />}
                </span>
                <h3 className="mt-4 text-lg font-black text-zinc-900">{isEn ? `${s.num}. ${s.title}` : s.title}</h3>
                <p className="mt-2 text-sm leading-7 text-stone-600">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── Trust & Verification ───────────── */}
      <section className="border-y border-stone-200 bg-[#f7faf8] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#d9e8dd] bg-white px-3 py-1.5 text-xs font-extrabold text-[#18583c]">
              <ShieldCheck className="h-4 w-4" strokeWidth={2} />
              {t.home.trustSectionEyebrow}
            </p>
            <h2 className="mt-4 text-2xl font-black text-zinc-900 sm:text-3xl">{t.home.trustSectionTitle}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">
              {t.home.trustSectionDesc}
            </p>
          </Reveal>

          <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: IdCard, ...t.home.trustCards[0] },
              { icon: Lock, ...t.home.trustCards[1] },
              { icon: FileText, ...t.home.trustCards[2] },
              { icon: Wrench, ...t.home.trustCards[3] },
            ].map((card, idx) => (
              <Reveal key={card.title} delay={idx * 55}>
                <article className="h-full rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ef] text-[#18583c]">
                    <card.icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold leading-6 text-zinc-900">{card.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">{card.desc}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Pricing ───────────── */}
      <section id="pricing" className="scroll-mt-36 bg-[#eef2f1] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-black uppercase tracking-[.18em] text-[#d96827]">{isEn ? "Clear packages" : isFr ? "Offres claires" : "باقات واضحة"}</span>
            <h2 className="mt-2 text-2xl font-black leading-tight text-[#183b2a] sm:text-4xl">{isEn ? "Packages suitable for individuals and businesses" : isFr ? "Des offres adaptées aux particuliers et aux entreprises" : "باقات مناسبة للأفراد والشركات"}</h2>
            <p className="mt-2 text-sm leading-6 text-[#6f7d77] sm:text-base">{isEn ? "Start for free and choose the package based on the amount of equipment and bookings you have." : isFr ? "Commencez gratuitement et choisissez l’offre selon le nombre d’équipements et de réservations." : "ابدأ مجاناً واختر الباقة حسب عدد المعدات والحجوزات لديك."}</p>
          </div>
          <div className="mt-8 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packageCards.map((plan) => (
            <article key={plan.id} className={`relative flex min-h-[360px] flex-col rounded-xl border px-5 py-5 transition-shadow duration-200 sm:px-6 ${plan.highlight ? "border-[#91aaa0] bg-[#eef4ef] shadow-[0_14px_28px_-24px_rgba(20,67,47,.55)] lg:-translate-y-2" : "border-[#dfe5e2] bg-white/75 shadow-[0_10px_24px_-26px_rgba(20,67,47,.45)]"}`}>
              {plan.highlight && <span className="absolute -top-3 start-5 rounded-md bg-[#d66f2d] px-3 py-1 text-[10px] font-black text-white shadow-sm">{isEn ? "Most in Demand" : isFr ? "Le plus demandé" : "الأكثر طلباً"}</span>}
              <h3 className="text-lg font-black text-[#183b2a]">{plan.name}</h3>
              <p className="mt-1 text-xs font-medium text-[#7d8984] sm:text-sm">{plan.desc}</p>
              <div className="mt-5 flex min-h-14 items-baseline justify-end gap-2 border-b border-[#dde6e1] pb-4">
                {plan.unit && <span className="text-xs font-bold text-[#718078]">{plan.unit}</span>}
                <span className="text-4xl font-black tracking-tight text-[#183b2a]">{plan.price}</span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5">
                {plan.features.map((feature) => <li key={feature} className="flex items-center gap-2 text-xs font-medium leading-5 text-[#65736d] sm:text-sm"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#21834f]" /><span>{feature}</span></li>)}
              </ul>
              <Link href={plan.link} className={`mt-5 inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2.5 text-center text-sm font-extrabold transition-colors ${plan.highlight ? "bg-[#214f3b] text-white hover:bg-[#173e2e]" : "border border-[#b9c6bf] bg-transparent text-[#214f3b] hover:border-[#214f3b] hover:bg-white"}`}>
                {isEn ? (plan.id === "free" ? "Start for free" : `Subscribe to ${plan.name}`) : isFr ? (plan.id === "free" ? "Commencer gratuitement" : `S’abonner à ${plan.name}`) : (plan.id === "free" ? "ابدأ مجاناً" : `اشترك في ${plan.name}`)}
              </Link>
            </article>
          ))}
          </div>
        </div>
      </section>

      {/* ───────────── Testimonials (Moroccan Users) ───────────── */}
      {dbTestimonials.length > 0 && <section className="border-t border-stone-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionTitle eyebrow={t.home.reviewsEyebrow} title={t.home.reviewsTitle} />
          </Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {dbTestimonials.map((review, idx) => {
              const displayName = review.renter.name;
              const displayComment = review.comment;
              const displayAvatar = review.renter.avatarUrl;
              const reviewCity = cityLabel(review.equipment.city, lang);
              return (
                <Reveal key={review.id} delay={idx * 80}>
                  <figure className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg">
                    <div className="mb-3 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <blockquote className="flex-1 text-sm leading-7 text-zinc-700">“{displayComment}”</blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 border-t border-stone-100 pt-4">
                      <Avatar name={displayName} src={displayAvatar} size={40} />
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-extrabold text-zinc-900">
                          <Link href={`/users/${review.renter.id}`} className="hover:text-[#14432f]">{displayName}</Link>
                          {review.renter.identityStatus === "verified" && <VerifiedBadge size={22} />}
                        </p>
                        <p className="text-xs text-stone-500">{reviewCity}</p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>}

      {/* ───────────── Owner CTA ───────────── */}
      <section className="mx-auto max-w-7xl bg-white px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-stone-200 bg-zinc-900 px-6 py-10 text-white shadow-lg sm:px-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-black sm:text-3xl">{t.home.ctaTitle}</h2>
              <p className="mt-3 text-sm leading-7 text-stone-300">{t.home.ctaDesc}</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href={user ? "/dashboard/equipment/new" : "/auth/register"}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#18583c] px-7 py-3.5 text-sm font-black text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#14432f] hover:shadow-lg active:scale-[0.98]"
              >
                <PackageCheck className="h-4 w-4" /> {t.home.ctaBtn}
              </Link>
              <Link
                href="/equipment"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10"
              >
                {t.home.ctaBrowse}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </SiteShell>
  );
}

function SectionTitle({
  eyebrow,
  title,
  desc,
  action,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <span className="text-xs font-black uppercase tracking-wider text-orange-600">{eyebrow}</span>
        <h2 className="mt-1 text-xl font-black text-zinc-900 sm:text-2xl">{title}</h2>
        {desc && <p className="mt-1 text-sm text-stone-500">{desc}</p>}
      </div>
      {action}
    </div>
  );
}
