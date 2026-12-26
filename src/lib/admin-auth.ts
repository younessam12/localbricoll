import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { ownerAdmin } from "@/db/schema";

const ADMIN_COOKIE_NAME = "rentix_owner_session";
const configuredAdminSecret = process.env.ADMIN_SESSION_SECRET?.trim();
if (process.env.NODE_ENV === "production" && !configuredAdminSecret) {
  throw new Error("ADMIN_SESSION_SECRET must be configured in production.");
}
const adminSecret = new TextEncoder().encode(configuredAdminSecret || "localbrico-development-admin-secret");

export type AdminConfig = {
  id: string;
  email: string;
  passwordHash: string;
  sessionVersion: number;
  updatedAt: Date;
};

export type AdminSession = {
  email: string;
  sessionVersion: number;
};

async function isHttpsRequest(): Promise<boolean> {
  try {
    const h = await headers();
    const proto = h.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim() === "https";
    const origin = h.get("origin") || h.get("referer") || "";
    if (origin.startsWith("https://")) return true;
  } catch {
    // Ignore outside request context
  }
  return false;
}

export async function getOrInitAdminConfig(): Promise<AdminConfig> {
  const existing = await db
    .select()
    .from(ownerAdmin)
    .where(eq(ownerAdmin.id, "owner"))
    .limit(1);

  if (existing[0]) return existing[0];
  throw new Error("Owner admin credentials are not initialized in the database.");
}

export async function verifyAdminCredentials(email: string, password: string): Promise<AdminConfig | null> {
  const config = await getOrInitAdminConfig();
  const normalized = email.trim().toLowerCase();
  // Constant-ish time check: always run bcrypt even if email mismatches
  const emailMatches =
    normalized.length === config.email.length &&
    crypto.timingSafeEqual(Buffer.from(normalized), Buffer.from(config.email.toLowerCase()));
  const passMatches = await bcrypt.compare(password, config.passwordHash);
  if (!emailMatches || !passMatches) return null;
  return config;
}

export async function createAdminSessionToken(email: string, sessionVersion: number): Promise<string> {
  return new SignJWT({
    adminEmail: email.toLowerCase().trim(),
    v: sessionVersion,
    scope: "owner_admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(adminSecret);
}

export async function setAdminSession(email: string, sessionVersion: number): Promise<void> {
  const token = await createAdminSessionToken(email, sessionVersion);
  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production" || await isHttpsRequest();
  jar.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE_NAME);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, adminSecret, { algorithms: ["HS256"] });
    if (payload.scope !== "owner_admin") return null;
    const tokenEmail = String(payload.adminEmail ?? "").toLowerCase().trim();
    const tokenVersion = Number(payload.v);
    if (!tokenEmail || !Number.isFinite(tokenVersion)) return null;

    const config = await getOrInitAdminConfig();
    if (tokenEmail !== config.email.toLowerCase().trim()) return null;
    if (tokenVersion !== config.sessionVersion) return null;

    return { email: config.email, sessionVersion: config.sessionVersion };
  } catch {
    return null;
  }
}

export async function updateAdminCredentials({
  currentPassword,
  newEmail,
  newPassword,
}: {
  currentPassword: string;
  newEmail?: string;
  newPassword?: string;
}): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const config = await getOrInitAdminConfig();
  const validCurrent = await bcrypt.compare(currentPassword, config.passwordHash);
  if (!validCurrent) {
    return { ok: false, error: "Current password is incorrect" };
  }

  const nextEmail = (newEmail ?? config.email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
    return { ok: false, error: "Please enter a valid email address" };
  }

  let nextHash = config.passwordHash;
  if (newPassword && newPassword.trim().length > 0) {
    if (newPassword.trim().length < 6) {
      return { ok: false, error: "New password must be at least 6 characters" };
    }
    nextHash = await bcrypt.hash(newPassword.trim(), 12);
  }

  const nextVersion = config.sessionVersion + 1;
  await db
    .update(ownerAdmin)
    .set({
      email: nextEmail,
      passwordHash: nextHash,
      sessionVersion: nextVersion,
      updatedAt: new Date(),
    })
    .where(eq(ownerAdmin.id, "owner"));

  await setAdminSession(nextEmail, nextVersion);
  return { ok: true, email: nextEmail };
}
