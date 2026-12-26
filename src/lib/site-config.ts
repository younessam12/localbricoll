import { eq } from "drizzle-orm";
import { db } from "@/db";
import { activityLogs, siteSettings } from "@/db/schema";
import { DEFAULT_PROMO_BANNER, DEFAULT_SITE_CONFIG, type SiteConfigData } from "@/lib/site-config-shared";

export { DEFAULT_SITE_CONFIG } from "@/lib/site-config-shared";
export type { SiteConfigData } from "@/lib/site-config-shared";

export async function getSiteConfig(): Promise<SiteConfigData> {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, "default"))
      .limit(1);
    const row = rows[0];
    if (!row) return DEFAULT_SITE_CONFIG;
    return {
      siteName: row.siteName || DEFAULT_SITE_CONFIG.siteName,
      tagline: row.tagline || DEFAULT_SITE_CONFIG.tagline,
      logoUrl: row.logoUrl ?? null,
      heroPhotoUrl: row.heroPhotoUrl ?? null,
      contactPhone: row.contactPhone || DEFAULT_SITE_CONFIG.contactPhone,
      contactEmail: row.contactEmail || DEFAULT_SITE_CONFIG.contactEmail,
      contactCity: row.contactCity || DEFAULT_SITE_CONFIG.contactCity,
      announcementText: row.announcementText ?? null,
      announcementLink: row.announcementLink || DEFAULT_SITE_CONFIG.announcementLink,
      announcementEndsAt: row.announcementEndsAt?.toISOString() ?? null,
      announcementEnabled: row.announcementEnabled ?? false,
      announcementTranslations: row.announcementTranslations ?? {},
      promoBanners: row.promoBannersConfigured ? (row.promoBanners ?? []) : [DEFAULT_PROMO_BANNER],
      promoBannersConfigured: row.promoBannersConfigured ?? false,
      planPrices: row.planPrices ?? DEFAULT_SITE_CONFIG.planPrices,
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export async function updateSiteConfig(patch: Partial<SiteConfigData>): Promise<SiteConfigData> {
  const current = await getSiteConfig();
  const next: SiteConfigData = {
    siteName: (patch.siteName ?? current.siteName).trim() || DEFAULT_SITE_CONFIG.siteName,
    tagline: (patch.tagline ?? current.tagline).trim() || DEFAULT_SITE_CONFIG.tagline,
    logoUrl: patch.logoUrl !== undefined ? (patch.logoUrl?.trim() || null) : current.logoUrl,
    heroPhotoUrl: patch.heroPhotoUrl !== undefined ? (patch.heroPhotoUrl?.trim() || null) : current.heroPhotoUrl,
    contactPhone: (patch.contactPhone ?? current.contactPhone).trim() || DEFAULT_SITE_CONFIG.contactPhone,
    contactEmail: (patch.contactEmail ?? current.contactEmail).trim() || DEFAULT_SITE_CONFIG.contactEmail,
    contactCity: (patch.contactCity ?? current.contactCity).trim() || DEFAULT_SITE_CONFIG.contactCity,
    announcementText:
      patch.announcementText !== undefined ? (patch.announcementText?.trim() || null) : current.announcementText,
    announcementLink: patch.announcementLink !== undefined ? (patch.announcementLink.trim() || "/equipment") : current.announcementLink,
    announcementEndsAt: patch.announcementEndsAt !== undefined ? patch.announcementEndsAt : current.announcementEndsAt,
    announcementEnabled: patch.announcementEnabled ?? current.announcementEnabled,
    announcementTranslations: patch.announcementTranslations ?? current.announcementTranslations,
    promoBanners: patch.promoBanners ?? current.promoBanners,
    promoBannersConfigured: patch.promoBannersConfigured ?? current.promoBannersConfigured,
    planPrices: patch.planPrices ?? current.planPrices,
  };

  await db
    .insert(siteSettings)
    .values({
      id: "default",
      ...next,
      announcementEndsAt: next.announcementEndsAt ? new Date(next.announcementEndsAt) : null,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: siteSettings.id,
      set: {
        ...next,
        announcementEndsAt: next.announcementEndsAt ? new Date(next.announcementEndsAt) : null,
        updatedAt: new Date(),
      },
    });

  return next;
}

export async function logActivity(entry: {
  eventType: string;
  path?: string | null;
  userId?: string | null;
  userName?: string | null;
  userEmail?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  meta?: string | null;
}): Promise<void> {
  try {
    await db.insert(activityLogs).values({
      eventType: entry.eventType,
      path: entry.path ?? null,
      userId: entry.userId ?? null,
      userName: null,
      userEmail: null,
      ip: null,
      userAgent: null,
      meta: entry.meta ?? null,
    });
  } catch (err) {
    console.error("Activity recording failed");
  }
}
