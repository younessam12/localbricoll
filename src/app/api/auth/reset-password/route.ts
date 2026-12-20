import { NextResponse } from "next/server";
import { resetPasswordWithToken } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";

export async function POST(req: Request) {
  const lang = await getServerLang();
  const isFr = lang === "fr";

  try {
    const body = await req.json();
    const token = String(body.token ?? "").trim();
    const password = String(body.password ?? "");

    if (!token) {
      return NextResponse.json(
        { error: isFr ? "Jeton manquant" : "رمز الاستعادة مفقود" },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: isFr ? "Le mot de passe doit contenir au moins 6 caractères" : "كلمة المرور يجب أن تكون 6 أحرف على الأقل" },
        { status: 400 }
      );
    }

    const ok = await resetPasswordWithToken(token, password);
    if (!ok) {
      return NextResponse.json(
        { error: isFr ? "Lien invalide ou expiré. Demandez un nouveau lien." : "الرابط غير صالح أو منتهي الصلاحية. اطلب رابطاً جديداً." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: isFr
        ? "Mot de passe mis à jour avec succès. Vous pouvez maintenant vous connecter."
        : "تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.",
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: isFr ? "Erreur lors de la réinitialisation" : "تعذّر تحديث كلمة المرور" },
      { status: 500 }
    );
  }
}
