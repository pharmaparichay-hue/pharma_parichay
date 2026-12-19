"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";

interface LangCtx {
  lang: Lang;
  t: (en: string, hi: string) => string;
  toggle: () => void;
}

const Ctx = createContext<LangCtx>({ lang: "en", t: (en) => en, toggle: () => {} });

export function useLang(): LangCtx { return useContext(Ctx); }

export function LanguageProvider({ children, initial }: { children: ReactNode; initial?: Lang }) {
  const [lang, set] = useState<Lang>(initial ?? "en");

  const toggle = useCallback(() => {
    const next = lang === "en" ? "hi" : "en";
    set(next);
    fetch("/api/lang", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: next }),
      cache: "no-store",
    }).catch(() => {});
  }, [lang]);

  return (
    <Ctx.Provider value={{ lang, t: (en, hi) => lang === "hi" ? hi : en, toggle }}>
      {children}
    </Ctx.Provider>
  );
}
