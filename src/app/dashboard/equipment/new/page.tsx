import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { EquipmentForm } from "@/components/equipment/EquipmentForm";
import { EquipmentVerificationGate } from "@/components/verification/EquipmentVerificationGate";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import Link from "next/link";
import { Crown } from "lucide-react";
import { db } from "@/db";
import { equipment, users } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function NewEquipmentPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const params = await searchParams;
  const initialCategory = params.category && ["construction","agriculture","photography","events","household","transport"].includes(params.category)
    ? params.category
    : "construction";
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/dashboard/equipment/new");

  const lang = await getServerLang();
  const isFr = lang === "fr";

  if (user.verificationStatus !== "verified") {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          title={isFr ? "Publier un équipement" : "إضافة معدة جديدة"}
          description={
            isFr
              ? "La vérification d'identité est requise avant toute publication"
              : "التحقق من الهوية مطلوب قبل نشر أي إعلان"
          }
        />
        <EquipmentVerificationGate
          verificationStatus={user.verificationStatus}
          rejectionReason={user.verificationRejectionReason}
        />
      </div>
    );
  }

  const now = new Date();
  if (
    user.plan === "pro" &&
    (user.subscriptionStatus !== "active" || !user.subscriptionEndAt || user.subscriptionEndAt.getTime() <= now.getTime())
  ) {
    await db.update(users).set({ plan: "free", subscriptionStatus: "inactive", subscriptionEndAt: null }).where(eq(users.id, user.id));
  }
  const isActivePro =
    user.plan === "pro" &&
    user.subscriptionStatus === "active" &&
    !!user.subscriptionEndAt &&
    user.subscriptionEndAt.getTime() > now.getTime();
  if (!isActivePro) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl border border-amber-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-700"><Crown className="h-7 w-7"/></div>
          <h1 className="mt-4 text-2xl font-black text-zinc-900">{lang === "fr" ? "Abonnement requis" : lang === "en" ? "Subscription required" : "خاصك اشتراك"}</h1>
          <p className="mt-3 text-sm leading-7 text-stone-600">{lang === "fr" ? "Un abonnement payé actif est requis pour publier une nouvelle annonce." : lang === "en" ? "An active paid subscription is required to publish a new listing." : "خاصك اشتراك مدفوع نشيط باش تنشر معدة جديدة."}</p>
          <Link href="/pricing" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#14432f] px-5 text-sm font-bold text-white">{lang === "fr" ? "Voir les offres" : lang === "en" ? "View plans" : "شوف العروض"}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title={isFr ? "Publier un équipement" : "إضافة معدة جديدة"}
        description={
          isFr
            ? "Renseignez les détails de votre matériel et fixez vos tarifs"
            : "املأ تفاصيل المعدة وحدد أسعارك، أو دع الذكاء الاصطناعي يقترحها"
        }
      />
      <EquipmentForm initial={null} initialCategory={initialCategory} />
    </div>
  );
}
