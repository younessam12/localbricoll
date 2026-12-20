import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword, setSession, getUserByEmail } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { logActivity } from "@/lib/site-config";

export async function POST(req: Request) {
  const lang = await getServerLang();
  const isFr = lang === "fr";
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const remember = body.remember !== false;
    if (!email || !password) {
      return NextResponse.json(
        { error: isFr ? "Veuillez saisir votre e-mail et mot de passe" : "يرجى إدخال البريد وكلمة المرور" },
        { status: 400 }
      );
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: isFr ? "Aucun compte trouvé avec cet e-mail" : "لا يوجد حساب مسجل بهذا البريد الإلكتروني" },
        { status: 401 }
      );
    }
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: isFr ? "Mot de passe incorrect" : "كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }
    if (user.isBlocked) {
      return NextResponse.json(
        { error: isFr ? "Ce compte est suspendu. Contactez le support." : "هذا الحساب موقوف. تواصل مع الدعم." },
        { status: 403 }
      );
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
    return NextResponse.json({
      ok: true,
      role: user.role,
      isAdmin: user.isAdmin,
      verificationStatus: user.verificationStatus,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: isFr ? "Une erreur inattendue est survenue" : "حدث خطأ غير متوقع" },
      { status: 500 }
    );
  }
}
