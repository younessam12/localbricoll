import { SubscriptionPricing } from "@/components/SubscriptionPricing";
import { SiteShell } from "@/components/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import { getSiteConfig } from "@/lib/site-config";
import { PricingBannerSlider } from "@/components/PricingBannerSlider";

export const dynamic = "force-dynamic";

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const initialPlan = ["1", "3", "6", "12"].includes(params.plan ?? "") ? Number(params.plan) as 1 | 3 | 6 | 12 : null;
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
      <PricingBannerSlider />
      <SubscriptionPricing currentPlan={currentPlan} planPrices={siteConfig.planPrices} isLoggedIn={Boolean(user)} initialPlan={initialPlan} />
    </SiteShell>
  );
}
