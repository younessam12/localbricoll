import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { identityVerifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { IdentityVerificationClient } from "@/components/verification/IdentityVerificationClient";

export const dynamic = "force-dynamic";

export default async function VerifyIdentityPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/verify-identity");

  const rows = await db
    .select()
    .from(identityVerifications)
    .where(eq(identityVerifications.userId, user.id))
    .orderBy(desc(identityVerifications.createdAt))
    .limit(1);

  const latest = rows[0]
    ? {
        id: rows[0].id,
        documentType: rows[0].documentType,
        idFrontImage: rows[0].idFrontImage,
        idBackImage: rows[0].idBackImage,
        selfieImage: rows[0].selfieImage,
        status: rows[0].status,
        rejectionReason: rows[0].rejectionReason,
        createdAt: rows[0].createdAt.toISOString(),
      }
    : null;

  return (
    <IdentityVerificationClient
      user={{
        id: user.id,
        name: user.name,
        verificationStatus: user.verificationStatus,
        verificationRejectionReason: user.verificationRejectionReason,
      }}
      initialLatest={latest}
    />
  );
}
