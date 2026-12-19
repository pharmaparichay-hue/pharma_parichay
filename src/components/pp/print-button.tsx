"use client";

import { Printer } from "lucide-react";
import { cn } from "@/lib/utils";

export function PrintButton({ label = "Print poster", className }: { label?: string; className?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={cn("btn btn-primary", className)}>
      <Printer /> {label}
    </button>
  );
}
