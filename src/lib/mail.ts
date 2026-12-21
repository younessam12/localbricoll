import nodemailer from "nodemailer";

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

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]!);
}

export async function sendIdentityResultEmail(input: { to: string; name: string; approved: boolean; reason?: string | null; retryUrl: string }) {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!gmailUser || !gmailPassword) return false;
  const name = escapeHtml(input.name);
  const reason = escapeHtml(input.reason ?? "");
  const subject = input.approved ? "تأكيد الهوية ديالك فـ LocalBrico" : "خاصنا تصويرة جديدة للبطاقة الوطنية";
  const content = input.approved
    ? `<p>مرحبا ${name}، الهوية ديالك تأكدات بنجاح. تقدر دابا تستعمل خدمات LocalBrico.</p>`
    : `<p>مرحبا ${name}، ما قدرناش نأكدو الهوية ديالك بهاد المرة.</p><p><strong>السبب:</strong> ${reason}</p><p><a href="${input.retryUrl}">عاود صيفط التصاور</a></p>`;
  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;border:1px solid #e7e5e4;border-radius:18px;color:#292524;line-height:1.9"><h2 style="color:#14432f">LocalBrico</h2>${content}</div>`;
  try {
    const transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: gmailUser, pass: gmailPassword }, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 20_000 });
    const delivered = await transport.sendMail({ from: `LocalBrico <${gmailUser}>`, to: input.to, subject, html });
    return delivered.accepted.some((address) => String(address).toLowerCase() === input.to.toLowerCase());
  } catch (error) {
    console.error("Identity result email delivery failed:", error instanceof Error ? error.message.slice(0, 100) : "unknown error");
    return false;
  }
}

export async function sendModerationEmail(input: { to: string; subject: string; title: string; message: string; actionUrl?: string }) {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!gmailUser || !gmailPassword) return false;
  const title = escapeHtml(input.title); const message = escapeHtml(input.message); const actionUrl = input.actionUrl ? escapeHtml(input.actionUrl) : "";
  try {
    const transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: gmailUser, pass: gmailPassword }, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 20_000 });
    const html = `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;border:1px solid #e7e5e4;border-radius:18px;color:#292524;line-height:1.9"><h2 style="color:#14432f">LocalBrico</h2><h3>${title}</h3><p>${message}</p>${actionUrl ? `<p><a href="${actionUrl}" style="color:#14432f;font-weight:bold">شوف التفاصيل</a></p>` : ""}</div>`;
    const sent = await transport.sendMail({ from: `LocalBrico <${gmailUser}>`, to: input.to, subject: input.subject, html });
    return sent.accepted.some((address) => String(address).toLowerCase() === input.to.toLowerCase());
  } catch (error) {
    console.error("Moderation email delivery failed:", error instanceof Error ? error.message.slice(0, 100) : "unknown error");
    return false;
  }
}
