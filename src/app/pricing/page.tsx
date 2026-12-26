import { SubscriptionPricing } from "@/components/SubscriptionPricing";
import { SiteShell } from "@/components/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const user = await getCurrentUser();
  const now = new Date();
  const siteConfig = await getSiteConfig();
  const currentPlan =
    user?.plan === "pro" &&
    user.subscriptionStatus === "active" &&
    !!user.subscriptionEndAt &&
    user.subscriptionEndAt.getTime() > now.getTime()
      ? "pro"
      : "free";
  return (
    <SiteShell>
      <SubscriptionPricing currentPlan={currentPlan} planPrices={siteConfig.planPrices} />
    </SiteShell>
  );
}
