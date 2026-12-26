import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";

const COOKIE = "localbrico_appeal_access";
const configuredSecret = process.env.AUTH_SECRET?.trim();
if (process.env.NODE_ENV === "production" && !configuredSecret) throw new Error("AUTH_SECRET must be configured in production.");
const secret = new TextEncoder().encode(configuredSecret || "localbrico-development-only-secret");

export async function setAppealSession(response: Response, userId: string, banAt: Date, secure: boolean) {
  const token = await new SignJWT({ uid: userId, banAt: banAt.getTime(), scope: "appeal_only" })
    .setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30m").sign(secret);
  response.headers.append("Set-Cookie", `${COOKIE}=${token}; Path=/; Max-Age=1800; HttpOnly; SameSite=Lax${secure || process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
  return response;
}

export async function getAppealUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    if (payload.scope !== "appeal_only" || typeof payload.uid !== "string" || typeof payload.banAt !== "number") return null;
    const [user] = await db.select().from(users).where(eq(users.id, payload.uid)).limit(1);
    if (!user || (user.accountStatus !== "banned" && !user.isBlocked) || user.bannedAt?.getTime() !== payload.banAt) return null;
    return user;
  } catch {
    return null;
  }
}

export async function clearAppealSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}
