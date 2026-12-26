import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, verifyPassword, setSession, getUserByEmail } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { logActivity } from "@/lib/site-config";
import { setAppealSession } from "@/lib/appeal-auth";
import { LANG_COOKIE, normalizeLang } from "@/lib/i18n";
import { rateAllowed } from "@/lib/security";

let dummyHash: Promise<string> | undefined;

export async function POST(req: Request) {
  const lang = await getServerLang();
  const isFr = lang === "fr";
  try {
    if (!await rateAllowed(req, "login-ip", 20, 900)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const remember = body.remember !== false;
    if (!email || !password || email.length > 160 || Buffer.byteLength(password, "utf8") > 72) {
      return NextResponse.json(
        { error: isFr ? "Veuillez saisir votre e-mail et mot de passe" : "يرجى إدخال البريد وكلمة المرور" },
        { status: 400 }
      );
    }
    if (!await rateAllowed(req, "login-account", 10, 900, email, true)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

    const user = await getUserByEmail(email);
    dummyHash ??= hashPassword("unused-localbrico-login-placeholder");
    const ok = await verifyPassword(password, user?.passwordHash ?? await dummyHash);
    if (!user) {
      return NextResponse.json(
        { error: isFr ? "Identifiants incorrects" : "بيانات تسجيل الدخول غير صحيحة" },
        { status: 401 }
      );
    }
    if (!ok) {
      return NextResponse.json(
        { error: isFr ? "Identifiants incorrects" : "بيانات تسجيل الدخول غير صحيحة" },
        { status: 401 }
      );
    }
    if (user.isBlocked || user.accountStatus === "banned") {
      const banAt = user.bannedAt ?? user.createdAt;
      const response = NextResponse.json({ code: "ACCOUNT_BANNED", error: "تم حظر الحساب ديالك", reason: user.banReason ?? "تم إيقاف الحساب بسبب مخالفة شروط المنصة.", bannedAt: banAt.toISOString() }, { status: 403 });
      await setAppealSession(response, user.id, banAt, new URL(req.url).protocol === "https:");
      return response;
    }

    await setSession(user.id, remember);
    await db.update(users).set({ lastSeenAt: new Date() }).where(eq(users.id, user.id));
    await logActivity({
      eventType: "login",
      path: "/auth/login",
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      meta: "User signed in",
    });
    const response = NextResponse.json({
      ok: true,
      role: user.role,
      isAdmin: user.isAdmin,
      verificationStatus: user.verificationStatus,
      language: normalizeLang(user.language),
    });
    response.cookies.set(LANG_COOKIE, normalizeLang(user.language), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return response;
  } catch (err) {
    console.error("Login failed");
    return NextResponse.json(
      { error: isFr ? "Une erreur inattendue est survenue" : "حدث خطأ غير متوقع" },
      { status: 500 }
    );
  }
}
