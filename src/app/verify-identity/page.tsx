import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DarijaIdentityFlow } from "@/components/verification/DarijaIdentityFlow";

export const dynamic = "force-dynamic";
export default async function VerifyIdentityPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/verify-identity");
  const allowed = ["unverified", "pending", "verified", "rejected"] as const;
  const state = allowed.includes(user.identityStatus as (typeof allowed)[number]) ? user.identityStatus as (typeof allowed)[number] : user.verificationStatus as (typeof allowed)[number];
  return <DarijaIdentityFlow initialStatus={state} initialReason={user.identityRejectionReason ?? user.verificationRejectionReason} reviewedAt={user.identityReviewedAt?.toISOString() ?? user.verifiedAt?.toISOString() ?? null} registeredName={user.name}/>;
}
