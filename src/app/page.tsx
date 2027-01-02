import "./homepage-rebuild.css";
import "./home-trust-cta.css";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Camera,
  CheckCircle2,
  CircleDollarSign,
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
import { HomeCategoryMarquee } from "@/components/HomeCategoryMarquee";
import { HowToRent } from "@/components/HowToRent";
import { LocalOrbitHero } from "@/components/LocalOrbitHero";
import { HomeListings } from "@/components/HomeListings";
import { Avatar } from "@/components/Media";
import { Reveal, AnimatedCounter } from "@/components/Motion";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/constants";
import { getListings, getFavoriteIds } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { copy, cityLabel } from "@/lib/i18n";
import { timeAgo } from "@/lib/utils";
import { db } from "@/db";
import { reviews, equipment, users, bookings } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "";
  const safeDb = async <T,>(label: string, query: Promise<T>, fallback: T): Promise<T> => {
    try { return await query; } catch { console.error(`Homepage ${label} query failed`); return fallback; }
  };
  const [lang, user, listings, latestReviews, catCounts, totals] = await Promise.all([
    getServerLang(),
    getCurrentUser(),
    getListings({ limit: 1000, sort: "newest" }),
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


  return (
    <SiteShell home>
      <div className="home-rebuild">
      <LocalOrbitHero publishHref={user ? "/dashboard/equipment/new" : "/auth/register"} avatars={dbTestimonials.flatMap(r => r.renter?.avatarUrl ? [r.renter.avatarUrl] : [])} />
      <HomeCategoryMarquee />
      <HomeListings listings={listings.map(({ id, title, category, subcategory, city, priceDay, priceWeek, priceMonth, images, featured, ratingAvg, reviewCount, owner }) => ({ id, title, category, subcategory, city, priceDay, priceWeek, priceMonth, images, featured, ratingAvg, reviewCount, owner: { id: owner.id, name: owner.name, avatarUrl: owner.avatarUrl, identityStatus: owner.identityStatus } }))} favoriteIds={Array.from(favSet)} initialCategory={category} publishHref={user ? "/dashboard/equipment/new" : "/auth/register"} />

      <HowToRent />

      {/* ───────────── Trust & Verification ───────────── */}
      <section className="home-trust home-trust-pro border-y border-stone-200 bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-9 px-4 sm:px-6 lg:grid-cols-[.88fr_1.12fr] lg:items-center lg:gap-12 lg:px-8">
          <Reveal className="home-trust-intro">
            <p className="section-eyebrow inline-flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
              الثقة والأمان
            </p>
            <h2 className="mt-5 max-w-xl text-3xl font-black leading-[1.12] tracking-tight text-[#1a1a1a] sm:text-4xl lg:text-[2.8rem]">كراء المعدات بثقة، من أول خطوة حتى التسليم</h2>
            <p className="mt-4 max-w-lg text-base leading-7 text-stone-600 sm:text-lg sm:leading-8">
              تجربة واضحة للطرفين: هوية موثقة، شروط كراء متفق عليها، ومعلومات محفوظة من لحظة الطلب حتى ترجع المعدة.
            </p>
          </Reveal>

          <Reveal className="home-trust-visual">
            <div className="home-trust-assurance" aria-label="مراحل الكراء الموثوق">
              <div className="home-trust-assurance-head">
                <span className="home-trust-assurance-mark"><ShieldCheck aria-hidden="true" /></span>
                <div><span>كراء موثوق</span><strong>خطوات واضحة من البداية</strong></div>
                <BadgeCheck className="home-trust-assurance-check" aria-hidden="true" />
              </div>
              <div className="home-trust-assurance-steps">
                <div><span className="home-trust-assurance-icon"><IdCard aria-hidden="true" /></span><span><strong>تحقق من الهوية</strong><small>تعرف على الطرف الآخر</small></span><CheckCircle2 className="home-trust-assurance-ok" aria-hidden="true" /></div>
                <div><span className="home-trust-assurance-icon"><FileText aria-hidden="true" /></span><span><strong>اتفاق قبل التسليم</strong><small>المدة والشروط تكون واضحة</small></span><CheckCircle2 className="home-trust-assurance-ok" aria-hidden="true" /></div>
                <div><span className="home-trust-assurance-icon"><Lock aria-hidden="true" /></span><span><strong>معلوماتك محفوظة</strong><small>خصوصيتك تبقى أولوية</small></span><CheckCircle2 className="home-trust-assurance-ok" aria-hidden="true" /></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────── Pricing ───────────── */}


      {/* ───────────── Testimonials (Moroccan Users) ───────────── */}
      {dbTestimonials.length > 0 && <section className="home-reviews border-t border-stone-200 bg-white py-16">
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
      <section className="home-owner-wrap mx-auto max-w-7xl bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="home-owner-cta home-owner-cta-pro">
            <div className="home-owner-copy">
              <span className="home-owner-badge">ربح من المعدات ديالك</span>
              <h2>عندك معدات في الكراج؟ كريها وربح منها</h2>
              <p>التسجيل مجاني، وإعلانك كيتنشر بعد التحقق من الهوية. حدد الثمن بالدرهم وتوصل بطلبات الكراء في مدينتك.</p>
              <div className="home-owner-actions">
                <Link
                  href={user ? "/dashboard/equipment/new" : "/auth/register"}
                  className="action-primary"
                >
                  <PackageCheck className="h-4 w-4" /> زيد إعلان
                </Link>
                <Link href="/equipment" className="action-secondary">
                  تصفح المعدات
                </Link>
              </div>
            </div>
            <div className="home-owner-art home-owner-benefits" aria-label="كيف تستفيد من معداتك">
              <div className="home-owner-benefit"><span><PackageCheck aria-hidden="true" /></span><strong>نشر إعلانك</strong><small>بخطوات سهلة</small></div>
              <div className="home-owner-benefit"><span><BadgeCheck aria-hidden="true" /></span><strong>توثيق الهوية</strong><small>ثقة بين الطرفين</small></div>
              <div className="home-owner-benefit"><span><CircleDollarSign aria-hidden="true" /></span><strong>دخل إضافي</strong><small>من معداتك</small></div>
            </div>
          </div>
        </Reveal>
      </section>
      </div>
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
        <span className="section-eyebrow">{eyebrow}</span>
        <h2 className="mt-1 text-xl font-black text-zinc-900 sm:text-2xl">{title}</h2>
        {desc && <p className="mt-1 text-sm text-stone-500">{desc}</p>}
      </div>
      {action}
    </div>
  );
}






