import nodemailer from "nodemailer";

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.trim();

  if (!user) {
    console.error("Missing environment variable: GMAIL_USER");
  }
  if (!pass) {
    console.error("Missing environment variable: GMAIL_APP_PASSWORD");
  }
  if (!user || !pass) return false;

  try {
    const transport = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
    await transport.sendMail({
      from: `LocalBrico <${user}>`,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error("Email delivery failed", error);
    return false;
  }
}
