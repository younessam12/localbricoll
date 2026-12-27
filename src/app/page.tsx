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
import { EquipmentFilters } from "@/components/equipment/EquipmentFilters";
import { Suspense } from "react";
import { EquipmentCard } from "@/components/EquipmentCard";
import { Avatar } from "@/components/Media";
import { Reveal, AnimatedCounter } from "@/components/Motion";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { CATEGORIES, PLANS } from "@/lib/constants";
import { getListings, getFavoriteIds } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { getSiteConfig } from "@/lib/site-config";
import { categoryLabel, copy, cityLabel } from "@/lib/i18n";
import { db } from "@/db";
import { reviews, equipment, users, bookings } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const safeDb = async <T,>(label: string, query: Promise<T>, fallback: T): Promise<T> => {
    try { return await query; } catch { console.error(`Homepage ${label} query failed`); return fallback; }
  };
  const [lang, user, siteConfig, listings, latestReviews, catCounts, totals] = await Promise.all([
    getServerLang(),
    getCurrentUser(),
    getSiteConfig(),
    getListings({ limit: 12, sort: "newest" }),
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
  const featured = [...listings]
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.views - a.views)
    .slice(0, 12);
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
  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <div className="relative isolate min-h-[300px] overflow-hidden rounded-[26px] bg-[#103826] shadow-[0_22px_54px_-25px_rgba(17,50,34,.32)] sm:min-h-[360px] lg:min-h-[390px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/banner-equipment.jpg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#0d3525]/85 via-[#0d3525]/45 to-transparent" />
          <div className="relative z-10 flex h-full min-h-[300px] flex-col justify-center px-5 py-8 text-white sm:min-h-[360px] sm:px-10 lg:min-h-[390px] lg:px-14">
            <span className="mb-3 w-fit rounded-full bg-[#14432f]/90 px-4 py-2 text-xs font-black">أكثر من 2,500 معدة متوفرة الآن</span>
            <h1 className="max-w-2xl text-3xl font-black leading-tight sm:text-5xl lg:text-6xl">
              <span className="block">معدات جديدة كل أسبوع</span>
              <span className="mt-1 block text-[#ef7b22]">في المغرب</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm font-semibold text-white/90 sm:text-base">احجز معدات البناء والفلاحة والنقل والمناسبات من مالكين موثّقين في مدينتك.</p>
            <div id="search" className="mt-5 max-w-4xl scroll-mt-36">
              <SearchBar />
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Equipment categories ───────────── */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-20 bg-white px-4 py-7 sm:px-6 lg:px-8">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-5">
          {CATEGORIES.map((c, idx) => (
            <Reveal key={c.slug} delay={idx * 50}>
              <Link
                href={`/equipment?category=${c.slug}`}
                className="group flex min-w-0 flex-col items-center text-center"
              >
                <div className="grid h-20 w-20 place-items-center rounded-full border-2 border-[#e7eee9] bg-white text-[#18583c] shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#ef7b22] group-hover:shadow-md sm:h-28 sm:w-28">
                  {(() => {
                    const CategoryIcon = categoryIcons[c.slug as keyof typeof categoryIcons] ?? Building2;
                    return <CategoryIcon className="h-9 w-9 sm:h-12 sm:w-12" strokeWidth={1.8} />;
                  })()}
                </div>
                <p className="mt-3 max-w-32 text-[11px] font-extrabold leading-5 text-zinc-900 sm:text-sm">
                  {categoryLabel(c, lang)}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── Featured Equipment ───────────── */}
      <section id="featured" className="scroll-mt-36 border-y border-stone-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div id="new-arrivals" className="scroll-mt-36" />
          <Reveal>
            <SectionTitle
              eyebrow="المعدات المتوفرة"
              title="كاطالوگ المعدات"
              desc={t.home.featDesc}
              action={
                <Link
                  href="/equipment"
                  className="hidden items-center gap-1.5 rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold text-zinc-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-stone-50 hover:shadow-xs sm:inline-flex"
                >
                  {t.home.viewAll} <ArrowIcon className="h-4 w-4" />
                </Link>
              }
            />
          </Reveal>

          <Suspense fallback={<div className="mt-5 h-20 animate-pulse rounded-2xl bg-stone-100" />}>
            <EquipmentFilters />
          </Suspense>

          {featured.length === 0 ? (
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
            <div className="mt-8 grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {featured.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 45}>
                  <EquipmentCard item={item} favorite={favSet.has(item.id)} />
                </Reveal>
              ))}
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/equipment"
              className="inline-flex items-center gap-2 rounded-xl bg-[#18583c] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#14432f]"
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
      <section id="pricing" className="scroll-mt-36 bg-[#f5f6f2] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <span className="text-xs font-black uppercase tracking-[.16em] text-orange-700">{isEn ? "Clear plans" : isFr ? "Des offres claires" : "باقات واضحة"}</span>
            <h2 className="mt-2 text-2xl font-black leading-tight text-[#183b2a] sm:text-3xl">{isEn ? "Packages suitable for individuals and businesses" : isFr ? "Des offres adaptées aux particuliers et aux entreprises" : "باقات مناسبة للأفراد والشركات"}</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600 sm:text-base">{isEn ? "Choose one of four paid plans." : isFr ? "Choisissez parmi quatre forfaits payants." : "اختر إحدى الباقات المدفوعة الأربع."}</p>
          </div>
          <div className="mt-8 grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan, idx) => (
            <article key={plan.id} className={`relative flex min-h-[380px] flex-col rounded-2xl border px-5 py-6 transition-shadow hover:shadow-lg sm:px-6 ${plan.highlight ? "border-[#14432f] bg-[#f2f7f2] shadow-[0_12px_32px_-20px_rgba(20,67,47,.65)]" : "border-[#e2e5df] bg-white shadow-sm"}`}>
              {plan.highlight && <span className="absolute -top-3 start-5 rounded-full bg-[#e58a30] px-3 py-1 text-[11px] font-black text-white shadow-sm">{isEn ? "Most in Demand" : isFr ? "Le plus demandé" : "الأكثر طلباً"}</span>}
              <h3 className="text-xl font-black text-[#183b2a]">{isFr ? plan.nameFr : plan.name}</h3>
              <p className="mt-1 text-sm text-stone-600">{plan.tagline}</p>
              <div className="mt-5 flex min-h-12 items-baseline gap-2 border-b border-[#e7ebe5] pb-5">
                <span className="text-3xl font-black tracking-tight text-[#183b2a]">{plan.price}</span>
                <span className="text-sm font-bold text-stone-600">{isEn ? "MAD" : isFr ? "MAD" : "درهم"}</span>
              </div>
              <ul className="mt-5 flex-1 space-y-3">
                {(isFr ? plan.featuresFr : plan.features).map((f) => <li key={f} className="flex items-start gap-2.5 text-sm leading-6 text-stone-700"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#21834f]" /><span>{f}</span></li>)}
              </ul>
              <Link href="/pricing" className={`mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-center text-sm font-extrabold transition-colors ${plan.highlight ? "bg-[#14432f] text-white hover:bg-[#103826]" : "border border-[#cad5cb] bg-white text-[#14432f] hover:border-[#14432f] hover:bg-[#f4f8f4]"}`}>
                {isFr ? `Choisir ${plan.nameFr}` : isEn ? `Choose ${plan.name}` : `اشترك في ${plan.name}`}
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
