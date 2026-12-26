import crypto from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { jwtVerify } from "jose";
import { NextResponse } from "next/server";
import { db, pool } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser, hashPassword, setSession } from "@/lib/auth";
import { setAppealSession } from "@/lib/appeal-auth";
import { LANG_COOKIE, normalizeLang } from "@/lib/i18n";
import { getGoogleRedirectUri, safeGoogleNext } from "@/lib/google-oauth";

const authSecret = process.env.AUTH_SECRET?.trim();
if (process.env.NODE_ENV === "production" && !authSecret) throw new Error("AUTH_SECRET must be configured in production.");
const secret = new TextEncoder().encode(authSecret || "localbrico-development-only-secret");

export async function GET(request: Request) {
  const url = new URL(request.url);
  const fail = () => {
    const response = NextResponse.redirect(new URL("/auth/login?error=google_failed", url.origin));
    response.cookies.set("localbrico_google_state", "", { httpOnly: true, sameSite: "lax", secure: url.protocol === "https:", path: "/", maxAge: 0 });
    return response;
  };
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = request.headers.get("cookie")?.split(";").map((v) => v.trim()).find((v) => v.startsWith("localbrico_google_state="))?.slice("localbrico_google_state=".length);
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !code || !state || !cookieState || state !== cookieState) return fail();

  try {
    const { payload: statePayload } = await jwtVerify(state, secret, { algorithms: ["HS256"] });
    const redirectUri = getGoogleRedirectUri(request.url);
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: GOOGLE_CLIENT_ID, client_secret: GOOGLE_CLIENT_SECRET, redirect_uri: redirectUri, grant_type: "authorization_code" }) });
    if (!tokenResponse.ok) return fail();
    const tokens = await tokenResponse.json() as { access_token?: string };
    if (!tokens.access_token) return fail();
    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${tokens.access_token}` } });
    if (!profileResponse.ok) return fail();
    const profile = await profileResponse.json() as { sub?: string; email?: string; email_verified?: boolean; name?: string; picture?: string };
    const email = profile.email?.trim().toLowerCase();
    if (!email || !profile.sub || profile.email_verified !== true) return fail();
    let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const linked = await pool.query("SELECT user_id FROM google_account_links WHERE subject=$1", [profile.sub]);
    if (linked.rows[0] && (!user || linked.rows[0].user_id !== user.id)) return fail();
    if (user && !linked.rows[0]) {
      const current = await getCurrentUser();
      if (!current || current.id !== user.id) {
        const response = NextResponse.redirect(new URL("/auth/login?error=google_link_required", url.origin));
        response.cookies.set("localbrico_google_state", "", { path: "/", maxAge: 0 });
        return response;
      }
      await pool.query("INSERT INTO google_account_links(subject,user_id) VALUES($1,$2)", [profile.sub, user.id]);
    }
    if (user && (user.isBlocked || user.accountStatus === "banned")) {
      const banAt = user.bannedAt ?? user.createdAt;
      const response = NextResponse.redirect(new URL("/appeal", url.origin));
      response.cookies.set("localbrico_google_state", "", { path: "/", maxAge: 0 });
      await setAppealSession(response, user.id, banAt, url.protocol === "https:");
      return response;
    }
    if (!user) {
      const storedLang = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${LANG_COOKIE}=`))?.slice(LANG_COOKIE.length + 1);
      const passwordHash = await hashPassword(crypto.randomBytes(48).toString("hex"));
      user = await db.transaction(async (tx) => {
        const [created] = await tx.insert(users).values({ name: (profile.name || email.split("@")[0]).slice(0, 120), email, passwordHash, avatarUrl: profile.picture || null, role: "both", language: normalizeLang(storedLang) }).returning();
        await tx.execute(sql`INSERT INTO google_account_links(subject,user_id) VALUES(${profile.sub},${created.id})`);
        return created;
      });
    } else if (!user.avatarUrl && profile.picture) {
      [user] = await db.update(users).set({ avatarUrl: profile.picture }).where(eq(users.id, user.id)).returning();
    }
    await setSession(user.id);
    const response = NextResponse.redirect(new URL(safeGoogleNext(statePayload.next), url.origin));
    response.cookies.set("localbrico_google_state", "", { path: "/", maxAge: 0 });
    response.cookies.set(LANG_COOKIE, normalizeLang(user.language), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return response;
  } catch (error) {
    console.error("Operation failed");
    return fail();
  }
}
