import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  BadgeCheck,
  Camera,
  CalendarDays,
  Check,
  Eye,
  Factory,
  Gauge,
  HardHat,
  MapPin,
  Tent,
  Tractor,
  Scale,
  ShieldCheck,
  Star,
  Tag,
  Truck,
  Wrench,
} from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { EquipmentCard } from "@/components/EquipmentCard";
import { EquipmentGallery } from "@/components/booking/EquipmentGallery";
import { AvailabilityCalendar } from "@/components/booking/AvailabilityCalendar";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Avatar, SmartImage } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { ReportButton } from "@/components/ReportDialog";
import { ListingComments } from "@/components/ListingComments";
import { Stars, Badge } from "@/components/ui";
import { CATEGORY_MAP, EQUIPMENT_STATUS } from "@/lib/constants";
import { getListingById, getRecommendations, getFavoriteIds } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatMad } from "@/lib/utils";
import { getServerLang } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Ctx): Promise<Metadata> {
  const { id } = await params;
  const item = await getListingById(id);
  return { title: item?.status === "active" && !item.owner.isBlocked && item.owner.accountStatus !== "banned" ? `${item.title} | LocalBrico` : "معدة | LocalBrico" };
}

export default async function EquipmentDetailPage({ params }: Ctx) {
  const { id } = await params;
  const item = await getListingById(id);
  if (!item) notFound();
  if (item.owner.isBlocked || item.owner.accountStatus === "banned" || item.status === "rejected") notFound();

  const [user, recs] = await Promise.all([
    getCurrentUser(),
    getRecommendations(item.category, item.city, item.id, 4),
  ]);
  if (item.status !== "active" && user?.id !== item.ownerId && !user?.isAdmin) notFound();
  const lang = await getServerLang();
  const favSet = user ? await getFavoriteIds(user.id) : new Set<string>();
  const cat = CATEGORY_MAP[item.category];
  const CategoryIcon = item.category === "construction" ? HardHat : item.category === "agriculture" ? Tractor : item.category === "photography" ? Camera : item.category === "events" ? Tent : item.category === "household" ? Wrench : Truck;
  const ranges = item.bookings.map((b) => ({ start: b.startDate, end: b.endDate, status: b.status }));
  const isOwner = user?.id === item.ownerId;
  const planBadge = item.owner.plan !== "free" ? (item.owner.plan === "business" ? "BUSINESS" : "PRO") : null;

  const specs: Array<[string, string | number | null, React.ReactNode]> = [
    ["الشركة المصنّعة", item.manufacturer, <Factory className="h-4 w-4" key="f" />],
    ["سنة الصنع", item.yearMade, <CalendarDays className="h-4 w-4" key="c" />],
    ["الوزن", item.weight, <Scale className="h-4 w-4" key="w" />],
    ["الاستهلاك / الطاقة", item.consumption, <Gauge className="h-4 w-4" key="g" />],
    ["الفئة الفرعية", item.subcategory, <Tag className="h-4 w-4" key="t" />],
    ["العنوان", item.address ?? item.city, <MapPin className="h-4 w-4" key="m" />],
  ];

  return (
    <SiteShell>
      <div className="equipment-detail mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-400">
          <Link href="/" className="hover:text-brand-600">الرئيسية</Link>
          <span>/</span>
          <Link href={`/equipment?category=${item.category}`} className="hover:text-brand-600">{cat?.name}</Link>
          <span>/</span>
          <span className="line-clamp-1 text-slate-600">{item.title}</span>
        </nav>

        {item.status !== "active" && (
          <div className={`mb-4 rounded-xl px-4 py-3 text-sm font-bold ring-1 ring-inset ${EQUIPMENT_STATUS[item.status].classes}`}>
            {item.status === "pending" ? "هذا الإعلان قيد المراجعة من طرف فريق LocalBrico وغير مرئي للعموم." : `الإعلان مرفوض: ${item.rejectionReason ?? ""}`}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main column */}
          <div className="space-y-6 lg:col-span-2">
            <EquipmentGallery images={item.images} gradient={cat?.gradient ?? "from-slate-300 to-slate-400"} title={item.title} />

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${cat?.soft}`}>
                    <CategoryIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> {item.subcategory ?? cat?.name}
                  </span>
                  {item.featured && <Badge className="border-0 bg-amber-100 text-amber-800"><Star className="h-3 w-3 fill-current" /> إعلان مميز</Badge>}
                  {item.owner.identityStatus === "verified" && (
                    <VerifiedBadge size={24} />
                  )}
                  {planBadge && <Badge className="border-0 bg-stone-100 text-zinc-800"><BadgeCheck className="h-3 w-3" /> {planBadge}</Badge>}
                </div>
                <h1 className="text-xl font-black leading-snug text-slate-900 sm:text-2xl">{item.title}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {item.reviewCount ? `${item.ratingAvg.toFixed(1)} (${item.reviewCount} تقييم)` : "جديد بدون تقييمات"}
                  </span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {item.city}</span>
                  <span className="inline-flex items-center gap-1"><Eye className="h-4 w-4" /> {item.views} مشاهدة</span>
                </div>
              </div>
              <FavoriteButton equipmentId={item.id} initial={favSet.has(item.id)} variant="solid" />
            </div>

            {/* Price tiers */}
            <div className="detail-prices grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { label: "يومي", value: item.priceDay, hint: "لمدة قصيرة" },
                { label: "أسبوعي", value: item.priceWeek, hint: `${Math.round((1 - item.priceWeek / (item.priceDay * 7)) * 100)}% توفير` },
                { label: "شهري", value: item.priceMonth, hint: `${Math.round((1 - item.priceMonth / (item.priceDay * 30)) * 100)}% توفير` },
              ].map((t) => (
                <div key={t.label} className="rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-sm">
                  <p className="text-xs font-bold text-slate-400">{t.label}</p>
                  <p className="mt-1 text-base font-black text-brand-700 sm:text-lg">{formatMad(t.value, "en")}{t.label === "يومي" ? ` / ${lang === "ar" ? "نهار" : lang === "fr" ? "jour" : "day"}` : ""}</p>
                  <p className="mt-0.5 text-[10px] font-bold text-emerald-600">{t.hint}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-base font-black text-slate-900">وصف المعدة</h2>
              <p className="whitespace-pre-line text-sm leading-8 text-slate-600">{item.description}</p>
            </section>

            {/* Specs */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-black text-slate-900">المواصفات التقنية</h2>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {specs.map(([label, value, icon]) => (
                  <div key={label as string} className="flex items-center gap-3 border-b border-dashed border-slate-100 pb-3 last:border-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">{icon}</span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-bold text-slate-400">{label}</dt>
                      <dd className="truncate text-sm font-extrabold text-slate-800">{value ?? "—"}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>

            {/* Calendar */}
            <AvailabilityCalendar ranges={ranges} />

            {/* Reviews */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-black text-slate-900">تقييمات المستأجرين ({item.reviewCount})</h2>
                {item.reviewCount > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-slate-900">{item.ratingAvg.toFixed(1)}</span>
                    <Stars value={item.ratingAvg} />
                  </div>
                )}
              </div>
              {item.reviews.length === 0 ? (
                <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
                  لا توجد تقييمات بعد — كن أول من يستأجر ويقيّم هذه المعدة.
                </div>
              ) : (
                <ul className="space-y-5">
                  {item.reviews.map((r) => (
                    <li key={r.id} className="flex gap-3 border-b border-slate-100 pb-5 last:border-0 last:pb-0">
                      <Avatar name={r.renter.name} src={r.renter.avatarUrl} size={42} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5"><Link href={`/users/${r.renter.id}`} className="text-sm font-extrabold text-slate-900 hover:text-[#14432f]">{r.renter.name}</Link>{r.renter.identityStatus==="verified"&&<VerifiedBadge size={14}/>}</div>
                          <span className="text-[11px] text-slate-400">{formatDate(r.createdAt)}</span>
                        </div>
                        <Stars value={r.rating} size={13} className="my-1" />
                        <p className="text-sm leading-7 text-slate-600">{r.comment}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <ListingComments listingId={item.id} ownerId={item.ownerId} viewerId={user?.id}/>
          </div>

          {/* Sticky aside */}
          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            <BookingWidget
              equipment={{
                id: item.id,
                ownerId: item.ownerId,
                title: item.title,
                priceDay: item.priceDay,
                priceWeek: item.priceWeek,
                priceMonth: item.priceMonth,
              }}
              ranges={ranges}
              authed={!!user}
              isOwner={isOwner}
            />

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-black text-slate-900">صاحب المعدة</h3>
              <div className="flex items-center gap-3">
                <Link href={`/users/${item.owner.id}`} aria-label={`شوف الملف الشخصي ديال ${item.owner.name}`}><Avatar name={item.owner.name} src={item.owner.avatarUrl} size={52} /></Link>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-sm font-extrabold text-slate-900">
                    <Link href={`/users/${item.owner.id}`} className="hover:text-[#14432f]">{item.owner.name}</Link>
                    {item.owner.identityStatus === "verified" && <VerifiedBadge size={24} />}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {item.owner.ratingAvg ? item.owner.ratingAvg.toFixed(1) : "—"}
                    </span>
                    <span>·</span>
                    <span>{item.owner.rentalsCount} كراء ناجح</span>
                  </div>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-400"><MapPin className="h-3.5 w-3.5" /> {item.owner.city}</p>
                </div>
              </div>
              {item.owner.bio && <p className="mt-3 line-clamp-3 text-xs leading-6 text-slate-500">{item.owner.bio}</p>}
              <div className="mt-4"><ReportButton userId={item.ownerId} listingId={item.id} ownProfile={isOwner}/></div>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50 p-5">
              <h3 className="flex items-center gap-2 text-sm font-black text-brand-900">
                <ShieldCheck className="h-4.5 w-4.5" width={18} height={18} /> حماية LocalBrico
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-6 text-brand-900/80">
                <li className="flex items-start gap-2"><Check className="mt-1 h-3.5 w-3.5 shrink-0" /> ادفع دائماً عبر المنصة — المبلغ محتجز حتى الاستلام.</li>
                <li className="flex items-start gap-2"><Check className="mt-1 h-3.5 w-3.5 shrink-0" /> افحص المعدة ووثّق حالتها بالصور عند الاستلام والإرجاع.</li>
                <li className="flex items-start gap-2"><Check className="mt-1 h-3.5 w-3.5 shrink-0" /> التأمين الاختياري يغطي التلف والضياع.</li>
                <li className="flex items-start gap-2"><Check className="mt-1 h-3.5 w-3.5 shrink-0" /> فريق دعم يتدخل في النزاعات خلال 24 ساعة.</li>
              </ul>
            </div>
          </aside>
        </div>

        {/* Recommendations */}
        {recs.length > 0 && (
          <section className="mt-14">
            <div className="mb-5 flex items-center gap-2">
              <h2 className="text-lg font-black text-zinc-900">معدات مشابهة قد تعجبك</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recs.map((r) => (
                <EquipmentCard key={r.id} item={r} favorite={favSet.has(r.id)} />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
