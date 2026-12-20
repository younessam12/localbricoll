import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { EquipmentForm } from "@/components/equipment/EquipmentForm";
import { EquipmentVerificationGate } from "@/components/verification/EquipmentVerificationGate";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function NewEquipmentPage() {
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
      <EquipmentForm initial={null} />
    </div>
  );
}
