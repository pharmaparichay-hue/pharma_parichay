"use client";

import { startTransition, useActionState } from "react";
import { Send } from "lucide-react";
import { complaintAction, type FormState } from "@/app/actions";
import { FilterSelect, type FilterSelectOption } from "./filter-select";
import { FormMessage } from "./form-message";

const TOPICS: FilterSelectOption[] = [
  { value: "Medicine enquiry", label: "Medicine enquiry" },
  { value: "Feedback", label: "Feedback" },
  { value: "Complaint: price", label: "Complaint: price" },
  { value: "Complaint: expired or wrong medicine", label: "Complaint: expired or wrong medicine" },
  { value: "Complaint: other", label: "Complaint: other" },
];

const fieldCls =
  "w-full rounded-xl border border-[#d8e5f6] bg-[#fafcff] px-3.5 py-2.5 text-sm text-[#091c47] placeholder:text-[#7c90ad] transition focus:border-[#1772d4] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#1772d4]/15";

const labelCls =
  "mb-1 block text-[10px] font-bold tracking-wider text-[#4b607e] uppercase sm:mb-1.5 sm:text-[11px]";

export function ComplaintForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(complaintAction, {});
  if (state.ok) return <FormMessage ok={state.ok} />;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="space-y-3 sm:space-y-4"
    >
      <input type="hidden" name="slug" value={slug} />

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <div>
          <label className={labelCls} htmlFor="c-name">Your name</label>
          <input id="c-name" name="name" required placeholder="Enter your full name" className={fieldCls} />
        </div>
        <div>
          <label className={labelCls} htmlFor="c-phone">Mobile</label>
          <input
            id="c-phone"
            name="phone"
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            placeholder="10-digit mobile number"
            className={fieldCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="c-kind">About</label>
        <FilterSelect
          id="c-kind"
          name="kind"
          defaultValue="Medicine enquiry"
          options={TOPICS}
          icon="topic"
        />
      </div>

      <div>
        <label className={labelCls} htmlFor="c-msg">Message</label>
        <textarea
          id="c-msg"
          name="message"
          required
          rows={3}
          placeholder="Write medicine name, enquiry or feedback details…"
          className={fieldCls}
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e6effa] bg-[#f9fbff] px-3.5 py-3 text-sm text-[#465a78] transition hover:border-[#b9d4f5] hover:bg-white">
        <input
          type="checkbox"
          name="to_department"
          className="mt-0.5 size-4 shrink-0 accent-[#0d3c91]"
        />
        <span>Also send this to the Pharma Parichay team, if the store does not resolve it</span>
      </label>

      <FormMessage error={state.error} />

      <button
        disabled={pending}
        className="btn w-full justify-center rounded-xl bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] px-6 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-12px_rgba(13,60,145,0.55)] hover:brightness-105 disabled:opacity-60 sm:w-auto sm:py-2.5"
      >
        <Send className="size-4" /> {pending ? "Sending…" : "Send to store"}
      </button>
    </form>
  );
}
