import { cookies } from "next/headers";
import { LANG_COOKIE, normalizeLang, type Lang } from "./i18n";

export async function getServerLang(): Promise<Lang> {
  const jar = await cookies();
  return normalizeLang(jar.get(LANG_COOKIE)?.value);
}
