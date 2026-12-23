export function getGoogleRedirectUri(requestUrl: string): string {
  const explicit = process.env.GOOGLE_REDIRECT_URI?.trim();
  if (explicit) return explicit;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const base = appUrl || requestUrl;
  return new URL("/api/auth/google/callback", base).toString();
}

export function safeGoogleNext(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  try {
    const resolved = new URL(value, "https://localbrico.invalid");
    return resolved.origin === "https://localbrico.invalid" ? `${resolved.pathname}${resolved.search}${resolved.hash}` : "/dashboard";
  } catch {
    return "/dashboard";
  }
}
