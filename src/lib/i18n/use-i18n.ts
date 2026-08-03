import { useEffect, useState } from "preact/hooks";
import { translations, type Locale, type TranslationKey } from "./translations";

const LOCALE_KEY = "winget-kit:locale";
const THEME_KEY = "winget-kit:theme";

export function useI18n() {
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window === "undefined") return "en";
    const saved = localStorage.getItem(LOCALE_KEY);
    return saved === "es" || saved === "pt" ? saved : "en";
  });
  const [dark, setDark] = useState(() => typeof window !== "undefined" && localStorage.getItem(THEME_KEY) === "dark");
  const t = (key: TranslationKey) => translations[locale][key];
  useEffect(() => { localStorage.setItem(LOCALE_KEY, locale); }, [locale]);
  useEffect(() => { document.documentElement.dataset.theme = dark ? "dark" : "light"; localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); }, [dark]);
  return { locale, setLocale, dark, setDark, t };
}
