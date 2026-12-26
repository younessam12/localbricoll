import { SubscriptionPricing } from "@/components/SubscriptionPricing";
import { SiteShell } from "@/components/SiteShell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const user = await getCurrentUser();
  const now = new Date();
  const currentPlan =
    user?.plan === "pro" &&
    user.subscriptionStatus === "active" &&
    !!user.subscriptionEndAt &&
    user.subscriptionEndAt.getTime() > now.getTime()
      ? "pro"
      : "free";
  return (
    <SiteShell>
      <SubscriptionPricing currentPlan={currentPlan} />
    </SiteShell>
  );
}
