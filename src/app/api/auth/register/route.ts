import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, setSession, getUserByEmail } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { logActivity } from "@/lib/site-config";
import { normalizeLang } from "@/lib/i18n";
import { rateAllowed } from "@/lib/security";

export async function POST(req: Request) {
  const lang = await getServerLang();
  const isFr = lang === "fr";
  try {
    if (!await rateAllowed(req, "register-ip", 10, 3600)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const city = String(body.city ?? "").trim();
    const role = ["owner", "renter", "both"].includes(body.role) ? body.role : "both";
    const language = normalizeLang(typeof body.language === "string" ? body.language : undefined);
    const password = String(body.password ?? "");

    if (name.length < 2 || name.length > 120 || phone.length > 30 || city.length > 100 || email.length > 160) {
      return NextResponse.json(
        { error: isFr ? "Le nom est trop court" : "الاسم قصير جداً" },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: isFr ? "Adresse e-mail invalide" : "بريد إلكتروني غير صالح" },
        { status: 400 }
      );
    }
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      return NextResponse.json(
        { error: isFr ? "Le mot de passe doit contenir au moins 8 caractères et au plus 72 octets." : "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل وألا تتجاوز 72 بايت." },
        { status: 400 }
      );
    }

    const existing = await getUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: isFr ? "Cet e-mail est déjà enregistré" : "هذا البريد الإلكتروني مسجل من قبل" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const rows = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        phone: phone || null,
        city: city || null,
        role,
        language,
        verificationStatus: "unverified",
      })
      .returning({ id: users.id, verificationStatus: users.verificationStatus });

    await setSession(rows[0].id);
    await logActivity({
      eventType: "signup",
      path: "/auth/register",
      userId: rows[0].id,
      userName: name,
      userEmail: email,
      meta: `New account registered (${city || "Morocco"})`,
    });
    return NextResponse.json({ ok: true, verificationStatus: rows[0].verificationStatus });
  } catch (err) {
    console.error("Registration failed");
    return NextResponse.json(
      { error: isFr ? "Une erreur inattendue est survenue" : "حدث خطأ غير متوقع" },
      { status: 500 }
    );
  }
}
