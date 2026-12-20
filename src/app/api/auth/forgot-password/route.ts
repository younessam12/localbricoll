import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { createPasswordResetToken, getUserByEmail } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/mail";
import { getServerLang } from "@/lib/i18n-server";

export async function POST(req: Request) {
  const lang = await getServerLang();
  const isFr = lang === "fr";

  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: isFr ? "Adresse e-mail invalide" : "يرجى إدخال بريد إلكتروني صحيح" },
        { status: 400 }
      );
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return NextResponse.json({
        ok: true,
        message: isFr
          ? "Si un compte existe avec cet e-mail, un lien de réinitialisation a été généré."
          : "إذا كان هذا البريد مسجلاً لدينا، فسيتم إنشاء رابط استعادة كلمة المرور.",
      });
    }

    const { token } = await createPasswordResetToken(user.id);
    const h = await headers();
    const host = h.get("host") || "localhost:3000";
    const proto = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || `${proto}://${host}`;
    const resetUrl = `${baseUrl}/auth/reset-password?token=${token}`;

    const mailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    const emailConfigured = Boolean(process.env.RESEND_API_KEY?.trim());

    return NextResponse.json({
      ok: true,
      delivered: mailResult.delivered,
      message: mailResult.delivered
        ? isFr
          ? "Un e-mail de réinitialisation vient d'être envoyé à votre adresse."
          : "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني."
        : isFr
          ? "Lien de réinitialisation prêt (aucun service SMTP/Resend configuré dans .env.local)."
          : "تم إنشاء رابط الاستعادة بنجاح (يمكنك تفعيل الإرسال عبر البريد بإضافة RESEND_API_KEY في .env.local).",
      // Only expose the reset URL when no email provider is configured yet
      ...(!emailConfigured ? { resetUrl } : {}),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: isFr ? "Erreur serveur" : "حدث خطأ غير متوقع" },
      { status: 500 }
    );
  }
}
