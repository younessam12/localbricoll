import { SubscriptionPricing } from "@/components/SubscriptionPricing";
import { SiteShell } from "@/components/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import { getSiteConfig } from "@/lib/site-config";
import Image from "next/image";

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
      <div className="mx-auto mt-6 grid max-w-5xl grid-cols-[2fr_1fr] gap-2 px-4 sm:mt-9">
        <div className="relative h-32 overflow-hidden rounded-2xl sm:h-52">
          <Image src="/banner-equipment.jpg" alt="" fill priority sizes="(max-width: 768px) 65vw, 650px" className="object-cover"/>
        </div>
        <div className="relative h-32 overflow-hidden rounded-2xl sm:h-52">
          <Image src="/profile-workshop-cover.webp" alt="" fill sizes="(max-width: 768px) 30vw, 330px" className="object-cover"/>
        </div>
      </div>
      <SubscriptionPricing currentPlan={currentPlan} planPrices={siteConfig.planPrices} isLoggedIn={Boolean(user)} initialPlan={initialPlan} />
    </SiteShell>
  );
}
