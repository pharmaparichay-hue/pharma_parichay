"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";

interface LangCtx {
  lang: Lang;
  t: (en: string, hi: string, mr?: string) => string;
  setLang: (next: Lang) => void;
  toggle: () => void;
}

const Ctx = createContext<LangCtx>({ lang: "en", t: (en) => en, setLang: () => {}, toggle: () => {} });

export function useLang(): LangCtx { return useContext(Ctx); }

export function LanguageProvider({ children, initial }: { children: ReactNode; initial?: Lang }) {
  const [lang, set] = useState<Lang>(initial ?? "en");

  const setLang = useCallback((next: Lang) => {
    set(next);
    fetch("/api/lang", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: next }),
      cache: "no-store",
    }).catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    const next: Lang = lang === "en" ? "hi" : lang === "hi" ? "mr" : "en";
    setLang(next);
  }, [lang, setLang]);

  return (
    <Ctx.Provider
      value={{
        lang,
        t: (en, hi, mr) => (lang === "mr" ? (mr ?? en) : lang === "hi" ? hi : en),
        setLang,
        toggle,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
