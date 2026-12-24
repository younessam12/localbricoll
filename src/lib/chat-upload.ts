import { createHmac, timingSafeEqual } from "crypto";

function signature(userId: string, url: string) {
  const secret = process.env.AUTH_SECRET?.trim() || (process.env.NODE_ENV !== "production" ? "localbrico-development-only-secret" : "");
  if (!secret) throw new Error("AUTH_SECRET is required");
  return createHmac("sha256", secret).update(JSON.stringify(["chat-upload", userId, url])).digest("hex");
}

export function signChatUpload(userId: string, url: string) {
  return signature(userId, url);
}

export function verifyChatUpload(userId: string, url: string, receipt: string) {
  if (!/^[a-f0-9]{64}$/.test(receipt)) return false;
  return timingSafeEqual(Buffer.from(signature(userId, url), "hex"), Buffer.from(receipt, "hex"));
}
