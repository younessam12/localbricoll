import { sendEmail } from "@/lib/mailer";

export async function sendResetCodeEmail(to: string, code: string) {
  const subject = "Your password reset code";
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;border:1px solid #e5e7eb;border-radius:14px;color:#14432f"><img src="https://localbrico2026.vercel.app/logo.png" alt="LocalBrico" width="150" style="height:auto"><h2>Your password reset code</h2><p>Enter this code to reset your password.</p><p style="font-size:36px;font-weight:bold;letter-spacing:8px;background:#eef5ef;padding:16px;border-radius:10px">${code}</p><p>This code expires in 10 minutes. If you did not request it, ignore this email.</p></div>`;
  return sendEmail(to, subject, html);
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<{ delivered: boolean; provider: "gmail" | "none" }> {
  const subject = "LocalBrico — Réinitialisation du mot de passe | استعادة كلمة المرور";
  const html = `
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
      `;
  const delivered = await sendEmail(to, subject, html);
  return { delivered, provider: delivered ? "gmail" : "none" };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]!);
}

export async function sendIdentityResultEmail(input: { to: string; name: string; approved: boolean; reason?: string | null; retryUrl: string }) {
  const name = escapeHtml(input.name);
  const reason = escapeHtml(input.reason ?? "");
  const subject = input.approved ? "تأكيد الهوية ديالك فـ LocalBrico" : "خاصنا تصويرة جديدة للبطاقة الوطنية";
  const content = input.approved
    ? `<p>مرحبا ${name}، الهوية ديالك تأكدات بنجاح. تقدر دابا تستعمل خدمات LocalBrico.</p>`
    : `<p>مرحبا ${name}، ما قدرناش نأكدو الهوية ديالك بهاد المرة.</p><p><strong>السبب:</strong> ${reason}</p><p><a href="${input.retryUrl}">عاود صيفط التصاور</a></p>`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;border:1px solid #e7e5e4;border-radius:18px;color:#292524;line-height:1.9"><h2 style="color:#14432f">LocalBrico</h2>${content}</div>`;
  return sendEmail(input.to, subject, html);
}

export async function sendModerationEmail(input: { to: string; subject: string; title: string; message: string; actionUrl?: string }) {
  const title = escapeHtml(input.title); const message = escapeHtml(input.message); const actionUrl = input.actionUrl ? escapeHtml(input.actionUrl) : "";
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;border:1px solid #e7e5e4;border-radius:18px;color:#292524;line-height:1.9"><h2 style="color:#14432f">LocalBrico</h2><h3>${title}</h3><p>${message}</p>${actionUrl ? `<p><a href="${actionUrl}" style="color:#14432f;font-weight:bold">شوف التفاصيل</a></p>` : ""}</div>`;
  return sendEmail(input.to, input.subject, html);
}
