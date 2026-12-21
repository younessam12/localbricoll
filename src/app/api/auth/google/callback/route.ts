import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { jwtVerify } from "jose";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, setSession } from "@/lib/auth";
import { setAppealSession } from "@/lib/appeal-auth";

const authSecret = process.env.AUTH_SECRET?.trim();
if (process.env.NODE_ENV === "production" && !authSecret) throw new Error("AUTH_SECRET must be configured in production.");
const secret = new TextEncoder().encode(authSecret || "localbrico-development-only-secret");

export async function GET(request: Request) {
  const url = new URL(request.url);
  const fail = () => NextResponse.redirect(new URL("/auth/login?error=google_failed", url.origin));
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = request.headers.get("cookie")?.split(";").map((v) => v.trim()).find((v) => v.startsWith("localbrico_google_state="))?.slice("localbrico_google_state=".length);
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !code || !state || !cookieState || state !== cookieState) return fail();

  try {
    await jwtVerify(state, secret);
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${url.origin}/api/auth/google/callback`;
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: GOOGLE_CLIENT_ID, client_secret: GOOGLE_CLIENT_SECRET, redirect_uri: redirectUri, grant_type: "authorization_code" }) });
    if (!tokenResponse.ok) return fail();
    const tokens = await tokenResponse.json() as { access_token?: string };
    if (!tokens.access_token) return fail();
    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${tokens.access_token}` } });
    if (!profileResponse.ok) return fail();
    const profile = await profileResponse.json() as { email?: string; email_verified?: boolean; name?: string; picture?: string };
    const email = profile.email?.trim().toLowerCase();
    if (!email || profile.email_verified !== true) return fail();
    let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (user && (user.isBlocked || user.accountStatus === "banned")) {
      const banAt = user.bannedAt ?? user.createdAt;
      const response = NextResponse.redirect(new URL("/appeal", url.origin));
      response.cookies.set("localbrico_google_state", "", { path: "/", maxAge: 0 });
      await setAppealSession(response, user.id, banAt, url.protocol === "https:");
      return response;
    }
    if (!user) {
      [user] = await db.insert(users).values({ name: (profile.name || email.split("@")[0]).slice(0, 120), email, passwordHash: await hashPassword(crypto.randomBytes(48).toString("hex")), avatarUrl: profile.picture || null, role: "both" }).returning();
    }
    await setSession(user.id);
    const response = NextResponse.redirect(new URL("/dashboard", url.origin));
    response.cookies.set("localbrico_google_state", "", { path: "/", maxAge: 0 });
    return response;
  } catch (error) {
    console.error("Google sign-in failed:", error);
    return fail();
  }
}
