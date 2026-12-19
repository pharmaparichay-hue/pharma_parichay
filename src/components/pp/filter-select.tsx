"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Building2, Check, ChevronDown, MapPin, MessageCircle, Store } from "lucide-react";

export type FilterSelectOption = {
  value: string;
  label: string;
  count?: number;
};

type FilterSelectProps = {
  id: string;
  name: string;
  defaultValue?: string;
  options: FilterSelectOption[];
  icon?: "state" | "district" | "type" | "topic";
};

const ICONS = {
  state: MapPin,
  district: Building2,
  type: Store,
  topic: MessageCircle,
} as const;

export function FilterSelect({
  id,
  name,
  defaultValue = "",
  options,
  icon = "state",
}: FilterSelectProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const Icon = ICONS[icon];

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const current = options.find((o) => o.value === value) ?? options[0];
  const isFiltered = Boolean(value);

  return (
    <div ref={rootRef} className={`relative ${open ? "z-40" : "z-10"}`}>
      <input type="hidden" name={name} value={value} />

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition focus:outline-none ${
          open
            ? "border-[#1772d4] bg-white ring-3 ring-[#1772d4]/15"
            : isFiltered
              ? "border-[#bfd6f6] bg-[#f4f8ff] hover:border-[#1772d4]"
              : "border-[#dce8f7] bg-[#fbfdff] hover:border-[#b9d4f5] hover:bg-white"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon
            className={`size-4 shrink-0 ${
              open || isFiltered ? "text-[#1772d4]" : "text-[#6b7f9e]"
            }`}
          />
          <span
            className={`truncate ${
              isFiltered ? "font-bold text-[#091c47]" : "font-medium text-[#3b4f6e]"
            }`}
          >
            {current?.label ?? ""}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1.5">
          {current?.count !== undefined && isFiltered && (
            <span className="rounded-full bg-[#dceaff] px-2 py-0.5 text-[11px] font-bold text-[#0d3c91] tabular-nums">
              {current.count}
            </span>
          )}
          <ChevronDown
            className={`size-4 text-[#5b708f] transition-transform duration-200 ${
              open ? "rotate-180 text-[#1772d4]" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={id}
          className="absolute right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#dce8f7] bg-white p-1.5 shadow-[0_22px_50px_-14px_rgba(13,59,122,0.26)]"
        >
          <div className="max-h-60 space-y-0.5 overflow-y-auto pr-0.5">
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <button
                  key={`${option.value}-${option.label}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setValue(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                    selected
                      ? "bg-[#eef5ff] font-bold text-[#0d3c91]"
                      : "font-medium text-[#091c47] hover:bg-[#f6faff] hover:text-[#1772d4]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`flex size-4 shrink-0 items-center justify-center rounded-full ${
                        selected ? "bg-[#0d3c91] text-white" : "text-transparent"
                      }`}
                    >
                      <Check className="size-2.5 stroke-[3]" />
                    </span>
                    <span className="truncate">{option.label}</span>
                  </span>

                  {option.count !== undefined && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        selected
                          ? "bg-[#dceaff] text-[#0d3c91]"
                          : "bg-[#f1f5fb] text-[#5b708f]"
                      }`}
                    >
                      {option.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
