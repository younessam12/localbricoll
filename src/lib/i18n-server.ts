import { cookies } from "next/headers";
import { LANG_COOKIE, normalizeLang, type Lang } from "./i18n";
import { getCurrentUser } from "./auth";

export async function getServerLang(): Promise<Lang> {
  const jar = await cookies();
  const saved = jar.get(LANG_COOKIE)?.value;
  if (saved === "ar" || saved === "en" || saved === "fr") return saved;
  try {
    const user = await getCurrentUser();
    if (user?.language === "ar" || user?.language === "en" || user?.language === "fr") return user.language;
  } catch (error) {
    console.error("Could not load account language preference:", error);
  }
  return normalizeLang(saved);
}
