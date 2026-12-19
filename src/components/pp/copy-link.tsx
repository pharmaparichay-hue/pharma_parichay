"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { t, type Lang } from "@/lib/i18n";

export function CopyLink({ url, className, lang = "en" }: { url: string; className?: string; lang?: Lang }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className ?? "btn btn-outline"}
      onClick={async () => {
        await navigator.clipboard.writeText(url);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}
    >
      {done ? <Check /> : <Copy />} {done ? t("Copied", lang) : t("Copy link", lang)}
    </button>
  );
}
