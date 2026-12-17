// Language of the public website (and the chat page's header). It is a browser preference,
// saved in localStorage, so it survives reloads and is remembered on the next visit. The chat
// bot's own language is separate: it belongs to the farmer and is stored by the backend.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

import { isLanguage, languageInfo, type Language } from "./i18n";
import { readStorage, writeStorage } from "./storage";

/** A piece of website text in all three languages. */
export type L = Record<Language, string>;

const STORAGE_KEY = "fa.siteLanguage";

/** Saved choice first, then the browser's language, then English. */
function initialLanguage(): Language {
  const saved = readStorage<unknown>("local", STORAGE_KEY, null);
  if (isLanguage(saved)) return saved;
  const browser = typeof navigator !== "undefined" ? navigator.language.slice(0, 2).toLowerCase() : "en";
  return isLanguage(browser) ? browser : "en";
}

interface SiteLanguage {
  lang: Language;
  dir: "ltr" | "rtl";
  setLang: (lang: Language) => void;
  /** The text in the current language, with `{name}` placeholders filled from `vars`. */
  tr: (text: L, vars?: Record<string, string | number>) => string;
  /** Several texts joined as a list ("a, b, c" in English, "a، b، c" in Urdu and Sindhi). */
  list: (items: L[]) => string;
}

const SiteLanguageContext = createContext<SiteLanguage | null>(null);

export function SiteLanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(initialLanguage);

  useEffect(() => writeStorage("local", STORAGE_KEY, lang), [lang]);

  const tr = useCallback(
    (text: L, vars?: Record<string, string | number>) => {
      const value = text[lang] || text.en;
      return vars ? value.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : value;
    },
    [lang],
  );
  const list = useCallback((items: L[]) => items.map((i) => i[lang] || i.en).join(lang === "en" ? ", " : "، "), [lang]);

  const value = useMemo(() => ({ lang, dir: languageInfo(lang).dir, setLang, tr, list }), [lang, tr, list]);
  return <SiteLanguageContext.Provider value={value}>{children}</SiteLanguageContext.Provider>;
}

/**
 * Fades `ref`'s element in when the language changes, so the switch to (or from) right-to-left
 * feels less abrupt. Not on the first render, and not for people who ask for reduced motion.
 * It animates the existing element, so nothing is re-mounted: open FAQ items and scroll stay.
 */
export function useLanguageFade(ref: RefObject<HTMLElement | null>, lang: Language) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = ref.current;
    if (!el?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "ease-out" });
    return () => animation.cancel();
  }, [lang, ref]);
}

export function useSiteLanguage(): SiteLanguage {
  const ctx = useContext(SiteLanguageContext);
  if (!ctx) throw new Error("useSiteLanguage must be used inside <SiteLanguageProvider>");
  return ctx;
}
