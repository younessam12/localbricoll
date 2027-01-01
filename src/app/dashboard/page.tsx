import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  Bot,
  CalendarClock,
  ClipboardList,
  Eye,
  Gauge,
  Gavel,
  HardHat,
  History,
  Heart,
  Inbox,
  PiggyBank,
  Plus,
  Package,
  Clock3,
  CheckCircle2,
  Receipt,
  Flag,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Store,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader, StatCard, cardCls, EmptyState } from "@/components/ui";
import { EarningsChart } from "@/components/dashboard/EarningsChart";
import { BookingsManager } from "@/components/dashboard/BookingsManager";
import { EquipmentCard } from "@/components/EquipmentCard";
import { SmartImage } from "@/components/Media";
import { Badge } from "@/components/ui";
import { CATEGORY_MAP, EQUIPMENT_STATUS } from "@/lib/constants";
import {
  getOwnerStats,
  getRenterStats,
  getAdminStats,
  getMonthlySeries,
  getBookingsFor,
  getListings,
  getFavoriteIds,
} from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { db } from "@/db";
import { equipment, disputes, users, identityVerifications } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { formatMad } from "@/lib/utils";

export const dynamic = "force-dynamic";

function VerificationBanner({ status, isFr }: { status: string; isFr: boolean }) {
  if (status === "verified") return null;
  const isPending = status === "pending";
  const isRejected = status === "rejected";
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
        isPending
          ? "border-amber-200 bg-amber-50 text-amber-950"
          : isRejected
            ? "border-rose-200 bg-rose-50 text-rose-950"
            : "border-orange-200 bg-orange-50 text-zinc-900"
      }`}
    >
      <div className="flex items-start gap-3">
        {isPending ? (
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        ) : (
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
        )}
        <div>
          <p className="text-sm font-black">
            {isPending
              ? isFr
                ? "Vérification d'identité en cours d'examen"
                : "توثيق هويتك قيد المراجعة حالياً"
              : isRejected
                ? isFr
                  ? "Vérification refusée — veuillez soumettre de nouveaux documents"
                  : "تم رفض توثيق الهوية — يرجى إعادة إرسال الوثائق"
                : isFr
                  ? "Vérifiez votre identité pour publier des équipements"
                  : "وثّق هويتك بالبطاقة الوطنية أو الجواز لنشر معداتك"}
          </p>
          <p className="mt-0.5 text-xs opacity-80">
            {isPending
              ? isFr
                ? "La publication d'annonces sera activée dès validation par l'équipe."
                : "سيتم تفعيل نشر المعدات فور موافقة الإدارة."
              : isFr
                ? "CIN (recto/verso) ou Passeport + Selfie requis."
                : "بطاقة التعريف (الوجهان) أو الجواز + صورة سيلفي."}
          </p>
        </div>
      </div>
      <Link
        href="/verify-identity"
        className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-black text-white transition hover:bg-orange-700"
      >
        {isPending
          ? isFr
            ? "Voir le statut"
            : "عرض الحالة"
          : isFr
            ? "Vérifier mon identité"
            : "توثيق الهوية الآن"}
      </Link>
    </div>
  );
}

export default async function DashboardHome() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
  if (!user) redirect("/auth/login");
  const me = user;
  const isFr = lang === "fr";

  if (me.role === "renter") return <RenterOverview userId={me.id} verificationStatus={me.verificationStatus} isFr={isFr} lang={lang} />;
  return <OwnerOverview userId={me.id} userName={me.name} verificationStatus={me.verificationStatus} isFr={isFr} lang={lang} />;
}

async function OwnerOverview({
  userId,
  userName,
  verificationStatus,
  isFr,
  lang,
}: {
  userId: string;
  userName: string;
  verificationStatus: string;
  isFr: boolean;
  lang: "ar" | "en" | "fr";
}) {
  const [stats, series, bookingRows, listings] = await Promise.all([
    getOwnerStats(userId),
    getMonthlySeries(6, userId),
    getBookingsFor(userId, "owner"),
    getListings({ ownerId: userId, limit: 50 }),
  ]);

  return (
    <div className="dashboard-overview mx-auto max-w-[1440px] space-y-6">
      <VerificationBanner status={verificationStatus} isFr={isFr} />
      <PageHeader
        title={`أهلاً بعودتك، ${userName.split(" ")[0]}`}
        description="هذه حصيلة نشاطك على LocalBrico خلال الفترة الأخيرة"
        action={
          <Link href="/dashboard/equipment/new" className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-orange-700">
            <Plus className="h-4 w-4" /> إضافة معدة
          </Link>
        }
      />

      <div className="dashboard-kpis grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-4">
        <StatCard icon={<Wallet className="h-5 w-5" />} label="الرصيد المتاح للسحب" value={formatMad(stats.available, lang)} sub={`محتجز: ${formatMad(stats.pending, lang)}`} />
        <StatCard icon={<Inbox className="h-5 w-5" />} label="طلبات قيد الانتظار" value={stats.requests} sub={stats.requests ? "تحتاج تأكيدك" : "لا جديد"} gradient="amber" />
        <StatCard icon={<Gauge className="h-5 w-5" />} label="معدل الإشغال (90 يوم)" value={`${stats.occupancy}%`} sub={`${stats.totalBookings} كراء مؤكد`} />
        <StatCard icon={<Store className="h-5 w-5" />} label="معدات نشطة" value={stats.activeListings} sub={`${stats.pendingListings} قيد المراجعة`} />
      </div>

      <div className="dashboard-overview-panels grid gap-5">
        <div className={cardCls + " dashboard-revenue-card p-5"}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-900"><TrendingUp className="h-4 w-4 text-brand-700" /> تطور الأرباح</h3>
              <p className="text-xs text-slate-400">صافي المبالغ المحصّلة آخر 6 أشهر</p>
            </div>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-black text-brand-700">{formatMad(series.reduce((s, p) => s + p.payout, 0), lang)}</span>
          </div>
          <EarningsChart data={series} mode="owner" />
        </div>

        <div className="dashboard-secondary-cards grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#14432f] px-2.5 py-1 text-[10px] font-black text-white">
              <Bot className="h-3 w-3" /> مستشار التسعير
            </span>
            <p className="mt-3 text-sm font-extrabold leading-7 text-zinc-800">
              حدّث أسعارك حسب الطلب والموسم في مدينتك لرفع معدل الإشغال حتى 23%.
            </p>
            <Link href="/dashboard/equipment/new" className="mt-3 inline-flex items-center gap-1 text-xs font-black text-orange-600 hover:underline">
              جرّب الاقتراح الذكي <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className={cardCls + " p-5"}>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-black text-slate-900"><Banknote className="h-4 w-4 text-brand-700" /> سحب الأرباح</h3>
            <p className="text-2xl font-black text-brand-700">{formatMad(stats.available, lang)}</p>
            <p className="mt-1 text-xs text-slate-400">رصيد قابل للتحويل إلى حسابك البنكي</p>
            <Link href="/dashboard/payments" className="mt-3 block rounded-xl bg-slate-900 py-2.5 text-center text-xs font-bold text-white hover:bg-slate-800">
              إدارة المدفوعات
            </Link>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex min-w-0 items-center gap-2 text-sm font-black text-slate-900"><Receipt className="h-4 w-4 shrink-0 text-brand-700" /> أحدث طلبات الكراء</h3>
          <Link href="/dashboard/bookings" className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline">
            كل الحجوزات <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
        <BookingsManager bookings={bookingRows} scope="owner" initialTab="incoming" limit={4} withTitle={false} />
      </div>

      <div className={cardCls + " overflow-hidden"}>
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="flex items-center gap-2 text-sm font-black text-slate-900"><HardHat className="h-4 w-4 text-brand-700" /> أداء معداتك</h3>
        </div>
        {listings.length === 0 ? (
          <div className="p-5">
            <EmptyState icon={<Package className="h-7 w-7" />} title="لم تنشر أي معدة بعد" description="أضف أول معدة لك وابدأ استقبال طلبات الكراء." action={
              <Link href="/dashboard/equipment/new" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white">إضافة معدة</Link>
            } />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {listings.slice(0, 5).map((it) => {
              const cat = CATEGORY_MAP[it.category];
              return (
                <div key={it.id} className="flex items-center gap-3 px-5 py-3">
                  <SmartImage src={it.images[0]} alt={it.title} gradient={cat?.gradient} className="h-12 w-16 rounded-lg" imgClassName="rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/equipment/${it.id}`} className="line-clamp-1 text-sm font-bold text-slate-800 hover:text-brand-700">{it.title}</Link>
                    <p className="text-[11px] text-slate-400">{formatMad(it.priceDay, lang)} / {lang === "ar" ? "نهار" : lang === "fr" ? "jour" : "day"} · <Eye className="inline h-3 w-3" /> {it.views}</p>
                  </div>
                  <Badge className={EQUIPMENT_STATUS[it.status]?.classes}>{EQUIPMENT_STATUS[it.status]?.label}</Badge>
                  <span className="hidden items-center gap-1 text-xs font-bold text-amber-600 sm:inline-flex"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {it.ratingAvg.toFixed(1)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

async function RenterOverview({
  userId,
  verificationStatus,
  isFr,
  lang,
}: {
  userId: string;
  verificationStatus: string;
  isFr: boolean;
  lang: "ar" | "en" | "fr";
}) {
  const [stats, bookingRows, popular] = await Promise.all([
    getRenterStats(userId),
    getBookingsFor(userId, "renter"),
    getListings({ sort: "popular", limit: 4 }),
  ]);
  const favSet = await getFavoriteIds(userId);

  return (
    <div className="dashboard-overview mx-auto max-w-[1440px] space-y-6">
      <VerificationBanner status={verificationStatus} isFr={isFr} />
      <PageHeader title="رحلات الكراء الخاصة بك" description="تابع حجوزاتك الحالية واكتشف معدات جديدة" />

      <div className="dashboard-kpis grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-4">
        <StatCard icon={<CalendarClock className="h-5 w-5" />} label="حجوزات جارية" value={stats.active} sub="قيد التأكيد أو مؤكدة" gradient="from-sky-500 to-blue-700" />
        <StatCard icon={<History className="h-5 w-5" />} label="كراء مكتمل" value={stats.completed} sub="تجربة موثّقة" gradient="from-brand-500 to-emerald-700" />
        <StatCard icon={<Heart className="h-5 w-5" />} label="في المفضلة" value={stats.favorites} sub="معدات تحتفظ بها" gradient="from-rose-500 to-pink-600" />
        <StatCard icon={<PiggyBank className="h-5 w-5" />} label="وفّرت حوالي" value={formatMad(stats.estimatedSavings, lang)} sub={`أنفقت ${formatMad(stats.spent, lang)} فقط`} gradient="from-amber-500 to-orange-600" />
      </div>

      <div>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-black text-slate-900"><CalendarDays className="h-4 w-4 text-brand-700" /> حجوزاتك الحالية</h3>
        <BookingsManager bookings={bookingRows} scope="renter" initialTab="current" limit={3} withTitle={false} />
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-600" />
          <h3 className="text-sm font-black text-slate-900">مقترحة لك</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((it) => (
            <EquipmentCard key={it.id} item={it} favorite={favSet.has(it.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

async function AdminOverview({ isFr }: { isFr: boolean }) {
  const [stats, series, pendingEquipment, openDisputes, flagged, pendingVerifs] = await Promise.all([
    getAdminStats(),
    getMonthlySeries(8),
    db.select().from(equipment).where(eq(equipment.status, "pending")).orderBy(desc(equipment.createdAt)).limit(5),
    db.query.disputes.findMany({ with: { booking: { with: { equipment: true } }, opener: true }, limit: 4 }),
    db.select().from(users).where(eq(users.fraudFlag, true)).limit(5),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(identityVerifications)
      .where(eq(identityVerifications.status, "pending")),
  ]);
  const pendingVerifCount = pendingVerifs[0]?.n ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title={isFr ? "Administration LocalBrico" : "لوحة إدارة المنصة"} description={isFr ? "Vue globale de l'activité" : "نظرة شاملة على أداء LocalBrico"} />

      {pendingVerifCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-3">
            <UserCheck className="h-5 w-5 text-amber-700" />
            <p className="text-sm font-black text-amber-950">
              {isFr
                ? `${pendingVerifCount} demande(s) de vérification d'identité en attente`
                : `يوجد ${pendingVerifCount} طلب توثيق هوية بانتظار مراجعتك`}
            </p>
          </div>
          <Link
            href="/dashboard/admin/verifications"
            className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-black text-white hover:bg-orange-700"
          >
            {isFr ? "Examiner maintenant" : "مراجعة الطلبات"}
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard icon={<Banknote className="h-5 w-5" />} label="إيراد المنصة" value={formatMad(stats.revenue)} sub="عمولات + تأمين" gradient="from-brand-500 to-emerald-700" />
        <StatCard icon={<Users className="h-5 w-5" />} label="المستخدمون" value={stats.users} sub={`${stats.flagged} مشبوه · ${stats.blocked} موقوف`} gradient="from-sky-500 to-blue-700" />
        <StatCard icon={<ClipboardList className="h-5 w-5" />} label="إعلانات نشطة" value={stats.activeListings} sub={`${stats.pendingListings} بانتظار المراجعة`} gradient="from-violet-500 to-purple-700" />
        <StatCard icon={<Gavel className="h-5 w-5" />} label="نزاعات مفتوحة" value={stats.disputes} sub={`${stats.bookings} حجز إجمالاً`} gradient="from-rose-500 to-red-600" />
      </div>

      <div className={cardCls + " p-5"}>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-black text-slate-900"><Banknote className="h-4 w-4 text-brand-700" /> الأداء المالي (8 أشهر)</h3>
        <EarningsChart data={series} mode="admin" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className={cardCls + " p-5"}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900"><Clock3 className="h-4 w-4 text-amber-600" /> إعلانات تنتظر المراجعة</h3>
            <Link href="/dashboard/admin/equipment" className="text-xs font-bold text-brand-700 hover:underline">الكل</Link>
          </div>
          {pendingEquipment.length === 0 ? (
            <p className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 py-6 text-xs text-slate-400"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> كل الإعلانات مُراجعة</p>
          ) : (
            <ul className="space-y-2">
              {pendingEquipment.map((e) => (
                <li key={e.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
                  <SmartImage src={e.images[0]} alt={e.title} className="h-10 w-14 rounded-lg" />
                  <span className="line-clamp-1 flex-1 text-xs font-bold text-slate-700">{e.title}</span>
                  <span className="text-[10px] text-slate-400">{formatMad(e.priceDay)}/يوم</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={cardCls + " p-5"}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900"><Flag className="h-4 w-4 text-amber-600" /> آخر النزاعات والتنبيهات</h3>
            <Link href="/dashboard/admin/disputes" className="text-xs font-bold text-brand-700 hover:underline">الكل</Link>
          </div>
          {openDisputes.length === 0 ? (
            <p className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 py-6 text-xs text-slate-400"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> لا نزاعات مفتوحة</p>
          ) : (
            <ul className="space-y-2">
              {openDisputes.map((d) => (
                <li key={d.id} className="rounded-xl border border-slate-100 p-2.5 text-xs">
                  <p className="font-black text-slate-800">{d.reason}</p>
                  <p className="mt-0.5 line-clamp-1 text-slate-400">{d.booking?.equipment?.title}</p>
                </li>
              ))}
            </ul>
          )}
          {flagged.length > 0 && (
            <Link href="/dashboard/admin" className="mt-3 block rounded-xl bg-rose-50 py-2.5 text-center text-xs font-bold text-rose-700">
              {flagged.length} حساب مشبوه يراجع — فحص الحسابات
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
