import crypto from "node:crypto";
import { SignJWT } from "jose";
import { NextResponse } from "next/server";
import { getGoogleRedirectUri, safeGoogleNext } from "@/lib/google-oauth";

const authSecret = process.env.AUTH_SECRET?.trim();
if (process.env.NODE_ENV === "production" && !authSecret) throw new Error("AUTH_SECRET must be configured in production.");
const secret = new TextEncoder().encode(authSecret || "localbrico-development-only-secret");

export async function GET(request: Request) {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return NextResponse.redirect(new URL("/auth/login?error=google_unavailable", request.url));
  }
  const redirectUri = getGoogleRedirectUri(request.url);
  const nonce = crypto.randomBytes(24).toString("hex");
  const next = safeGoogleNext(new URL(request.url).searchParams.get("next"));
  const state = await new SignJWT({ nonce, next }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("10m").sign(secret);
  const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  target.search = new URLSearchParams({ client_id: GOOGLE_CLIENT_ID, redirect_uri: redirectUri, response_type: "code", scope: "openid email profile", state }).toString();
  const response = NextResponse.redirect(target);
  response.cookies.set("localbrico_google_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" || new URL(request.url).protocol === "https:", path: "/", maxAge: 600 });
  return response;
}
