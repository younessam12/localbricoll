import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users, type User } from "@/db/schema";
import { eq } from "drizzle-orm";

const COOKIE_NAME = "rentix_session";
const LEGACY_COOKIE_NAMES = ["localbrico_session", "rentix_auth"] as const;
const authSecret = process.env.AUTH_SECRET?.trim();
if (process.env.NODE_ENV === "production" && !authSecret) {
  throw new Error("AUTH_SECRET must be configured in production.");
}
const secret = new TextEncoder().encode(authSecret || "localbrico-development-only-secret");

export type SafeUser = Omit<User, "passwordHash">;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ uid: userId, scope: "user_session" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

async function isHttpsRequest(): Promise<boolean> {
  try {
    const h = await headers();
    const proto = h.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim() === "https";
    const origin = h.get("origin") || h.get("referer") || "";
    if (origin.startsWith("https://")) return true;
  } catch {
    // Fallback when headers() is unavailable outside request scope
  }
  return false;
}

export async function setSession(userId: string, remember = true): Promise<void> {
  const token = await createSessionToken(userId);
  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production" || await isHttpsRequest();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}),
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value
    ?? LEGACY_COOKIE_NAMES.map((name) => jar.get(name)?.value).find((value) => Boolean(value));
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    if (typeof payload.uid !== "string" || (payload.scope !== undefined && payload.scope !== "user_session")) return null;
    const userId = payload.uid as string;
    const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!rows[0]) return null;
    if (rows[0].passwordChangedAt && (!payload.iat || payload.iat * 1000 <= rows[0].passwordChangedAt.getTime())) return null;
    if (rows[0].accountStatus === "banned" || rows[0].isBlocked) return null;
    const { passwordHash, ...safe } = rows[0];
    return safe;
  } catch {
    return null;
  }
}
export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const rows = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
  return rows[0] ?? null;
}
