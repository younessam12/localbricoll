export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<{ delivered: boolean; provider: "resend" | "none" }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "LocalBrico <onboarding@resend.dev>";

  if (!apiKey) {
    return { delivered: false, provider: "none" };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "LocalBrico — Réinitialisation du mot de passe | استعادة كلمة المرور",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
          <h2 style="color: #14432f; margin-bottom: 12px;">LocalBrico</h2>
          <p style="color: #18181b; font-size: 14px; line-height: 1.6;">
            Bonjour ${name},<br/><br/>
            Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour en choisir un nouveau (lien valable 1 heure) :
          </p>
          <p style="margin: 24px 0;">
            <a href="${resetUrl}" style="background: #ea580c; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
              Réinitialiser mon mot de passe
            </a>
          </p>
          <p style="color: #71717a; font-size: 12px;">Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("Resend error:", res.status, text);
    return { delivered: false, provider: "resend" };
  }

  return { delivered: true, provider: "resend" };
}
