import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSiteConfig, logActivity, updateSiteConfig } from "@/lib/site-config";
import type { PromoBanner, SiteLanguageCopy } from "@/lib/site-config-shared";

const MAX_LOGO_CHARS = 3_000_000;

function isValidOptionalImage(val: unknown): string | null | undefined {
  if (val === undefined) return undefined;
  if (val === null) return null;
  const s = String(val).trim();
  if (!s) return null;
  if (s.length > MAX_LOGO_CHARS) return undefined;
  if (/^https?:\/\/.+/.test(s)) return s;
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
  return undefined;
}

function safeLink(value: unknown): string | null {
  const link = String(value ?? "").trim();
  if (!link || link.length > 500) return null;
  if (link.startsWith("/") && !link.startsWith("//")) return link;
  if (/^https:\/\/.+/i.test(link)) return link;
  return null;
}

function normalizeDate(value: unknown): string | null | undefined {
  if (value === null || value === "") return null;
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) return undefined;
  return new Date(value).toISOString();
}

function normalizeBanners(value: unknown): PromoBanner[] | null {
  if (!Array.isArray(value) || value.length > 30) return null;
  const result: PromoBanner[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const copy = row.copy as Record<string, unknown> | undefined;
    const normalizedCopy = {} as PromoBanner["copy"];
    for (const locale of ["fr", "ar", "en"] as const) {
      const fields = copy?.[locale] as Record<string, unknown> | undefined;
      if (!fields) return null;
      normalizedCopy[locale] = {
        label: String(fields.label ?? "").trim().slice(0, 80),
        title: String(fields.title ?? "").trim().slice(0, 150),
        subtitle: String(fields.subtitle ?? "").trim().slice(0, 240),
        buttonText: String(fields.buttonText ?? "").trim().slice(0, 60),
      };
    }
    const buttonLink = safeLink(row.buttonLink);
    const imageUrl = isValidOptionalImage(row.imageUrl);
    const startsAt = normalizeDate(row.startsAt);
    const endsAt = normalizeDate(row.endsAt);
    const order = Number(row.order);
    if (
      !String(row.id ?? "").trim() || !buttonLink || !/^#[\da-f]{6}$/i.test(String(row.backgroundColor ?? "")) ||
      imageUrl === undefined || startsAt === undefined || endsAt === undefined || !Number.isInteger(order) ||
      typeof row.active !== "boolean" || Object.values(normalizedCopy).some((text) => !text.title || !text.buttonText)
    ) return null;
    result.push({
      id: String(row.id).slice(0, 64), copy: normalizedCopy, buttonLink,
      backgroundColor: String(row.backgroundColor), imageUrl: imageUrl ?? null,
      startsAt, endsAt, active: row.active, order,
    });
  }
  return result.sort((a, b) => a.order - b.order);
}

function normalizeAnnouncementTranslations(value: unknown): Partial<SiteLanguageCopy> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const result: Partial<SiteLanguageCopy> = {};
  for (const locale of ["fr", "ar", "en"] as const) {
    if (row[locale] !== undefined) result[locale] = String(row[locale]).trim().slice(0, 300);
  }
  return result;
}

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const config = await getSiteConfig();
  return NextResponse.json(config);
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const logoUrl = isValidOptionalImage(body.logoUrl);
    if (body.logoUrl !== undefined && body.logoUrl !== null && String(body.logoUrl).trim() !== "" && logoUrl === undefined) {
      return NextResponse.json(
        { error: "Invalid logo image format or file too large." },
        { status: 400 }
      );
    }

    const heroPhotoUrl = isValidOptionalImage(body.heroPhotoUrl);
    if (
      body.heroPhotoUrl !== undefined &&
      body.heroPhotoUrl !== null &&
      String(body.heroPhotoUrl).trim() !== "" &&
      heroPhotoUrl === undefined
    ) {
      return NextResponse.json(
        { error: "Invalid hero image format or URL." },
        { status: 400 }
      );
    }

    const normalizedBanners = body.promoBanners !== undefined ? normalizeBanners(body.promoBanners) : undefined;
    if (body.promoBanners !== undefined && normalizedBanners === null) {
      return NextResponse.json({ error: "One or more banner fields are invalid." }, { status: 400 });
    }
    const normalizedAnnouncementTranslations = body.announcementTranslations !== undefined
      ? normalizeAnnouncementTranslations(body.announcementTranslations)
      : undefined;
    if (body.announcementTranslations !== undefined && normalizedAnnouncementTranslations === null) {
      return NextResponse.json({ error: "Announcement text must be provided by language." }, { status: 400 });
    }
    const normalizedAnnouncementLink = body.announcementLink !== undefined ? safeLink(body.announcementLink) : undefined;
    if (body.announcementLink !== undefined && normalizedAnnouncementLink === null) {
      return NextResponse.json({ error: "Announcement link must be a local path or a secure URL." }, { status: 400 });
    }
    const promoBanners = normalizedBanners ?? undefined;
    const announcementTranslations = normalizedAnnouncementTranslations ?? undefined;
    const announcementLink = normalizedAnnouncementLink ?? undefined;
    const announcementEndsAt = body.announcementEndsAt !== undefined ? normalizeDate(body.announcementEndsAt) : undefined;
    if (body.announcementEndsAt !== undefined && announcementEndsAt === undefined) {
      return NextResponse.json({ error: "Announcement end date is invalid." }, { status: 400 });
    }
    if (body.announcementEnabled !== undefined && typeof body.announcementEnabled !== "boolean") {
      return NextResponse.json({ error: "Announcement visibility must be on or off." }, { status: 400 });
    }
    let planPrices = undefined;
    if (body.planPrices !== undefined) {
      const source = body.planPrices as Record<string, unknown>;
      const normalized = { "1": Number(source["1"]), "3": Number(source["3"]), "6": Number(source["6"]), "12": Number(source["12"]) };
      if (Object.values(normalized).some((price) => !Number.isInteger(price) || price <= 0 || price > 100000)) {
        return NextResponse.json({ error: "Plan prices must be valid positive MAD amounts." }, { status: 400 });
      }
      planPrices = normalized;
    }

    const updated = await updateSiteConfig({
      siteName: body.siteName !== undefined ? String(body.siteName) : undefined,
      tagline: body.tagline !== undefined ? String(body.tagline) : undefined,
      logoUrl,
      heroPhotoUrl,
      contactPhone: body.contactPhone !== undefined ? String(body.contactPhone) : undefined,
      contactEmail: body.contactEmail !== undefined ? String(body.contactEmail) : undefined,
      contactCity: body.contactCity !== undefined ? String(body.contactCity) : undefined,
      announcementText:
        body.announcementText !== undefined ? (body.announcementText ? String(body.announcementText) : null) : undefined,
      announcementLink,
      announcementEndsAt,
      announcementEnabled: body.announcementEnabled,
      announcementTranslations,
      promoBanners,
      promoBannersConfigured: body.promoBanners !== undefined ? true : undefined,
      planPrices,
    });

    await logActivity({
      eventType: "site_settings_updated",
      path: "/admin-access",
      userName: "Site Owner",
      userEmail: admin.email,
      meta: `Updated branding (${updated.siteName})`,
    });

    return NextResponse.json({ ok: true, config: updated });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "Failed to save site settings." }, { status: 500 });
  }
}
