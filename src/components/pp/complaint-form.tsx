"use client";

import { startTransition, useActionState } from "react";
import { Send } from "lucide-react";
import { complaintAction, type FormState } from "@/app/actions";
import { FilterSelect, type FilterSelectOption } from "./filter-select";
import { FormMessage } from "./form-message";
import { useLang } from "./language-provider";

const fieldCls =
  "w-full rounded-xl border border-[#d8e5f6] bg-[#fafcff] px-3.5 py-2.5 text-sm text-[#091c47] placeholder:text-[#7c90ad] transition focus:border-[#1772d4] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#1772d4]/15";

const labelCls =
  "mb-1 block text-[10px] font-bold tracking-wider text-[#4b607e] uppercase sm:mb-1.5 sm:text-[11px]";

export function ComplaintForm({ slug }: { slug: string }) {
  const { t } = useLang();
  const [state, action, pending] = useActionState<FormState, FormData>(complaintAction, {});
  if (state.ok) return <FormMessage ok={state.ok} />;

  const topics: FilterSelectOption[] = [
    { value: "Medicine enquiry", label: t("Medicine enquiry", "दवा पूछताछ", "औषध चौकशी") },
    { value: "Feedback", label: t("Feedback", "सुझाव / फीडबैक", "अभिप्राय / सूचना") },
    { value: "Complaint: price", label: t("Complaint: price", "शिकायत: कीमत", "तक्रार: किंमत") },
    { value: "Complaint: expired or wrong medicine", label: t("Complaint: expired or wrong medicine", "शिकायत: एक्सपायर या गलत दवा", "तक्रार: एक्सपायर्ड किंवा चुकीचे औषध") },
    { value: "Complaint: other", label: t("Complaint: other", "शिकायत: अन्य", "तक्रार: इतर") },
  ];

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
          <label className={labelCls} htmlFor="c-name">{t("Your name", "आपका नाम", "तुमचे नाव")}</label>
          <input id="c-name" name="name" required placeholder={t("Enter your full name", "अपना पूरा नाम लिखें", "तुमचे पूर्ण नाव लिहा")} className={fieldCls} />
        </div>
        <div>
          <label className={labelCls} htmlFor="c-phone">{t("Mobile", "मोबाइल", "मोबाईल")}</label>
          <input
            id="c-phone"
            name="phone"
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            placeholder={t("10-digit mobile number", "10 अंकों का मोबाइल नंबर", "10 अंकी मोबाईल नंबर")}
            className={fieldCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="c-kind">{t("About", "विषय", "विषय")}</label>
        <FilterSelect
          id="c-kind"
          name="kind"
          defaultValue="Medicine enquiry"
          options={topics}
          icon="topic"
        />
      </div>

      <div>
        <label className={labelCls} htmlFor="c-msg">{t("Message", "संदेश", "संदेश")}</label>
        <textarea
          id="c-msg"
          name="message"
          required
          rows={3}
          placeholder={t("Write medicine name, enquiry or feedback details…", "दवा का नाम, पूछताछ या सुझाव लिखें…", "औषधाचे नाव, चौकशी किंवा अभिप्राय लिहा…")}
          className={fieldCls}
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e6effa] bg-[#f9fbff] px-3.5 py-3 text-sm text-[#465a78] transition hover:border-[#b9d4f5] hover:bg-white">
        <input
          type="checkbox"
          name="to_department"
          className="mt-0.5 size-4 shrink-0 accent-[#0d3c91]"
        />
        <span>{t("Also send this to the Pharma Parichay team, if the store does not resolve it", "यदि स्टोर समाधान न करे तो इसे Pharma Parichay टीम को भी भेजें", "स्टोअरने निराकरण न केल्यास हा संदेश Pharma Parichay टीमकडेही पाठवा")}</span>
      </label>

      <FormMessage error={state.error} />

      <button
        disabled={pending}
        className="btn w-full justify-center rounded-xl bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] px-6 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-12px_rgba(13,60,145,0.55)] hover:brightness-105 disabled:opacity-60 sm:w-auto sm:py-2.5"
      >
        <Send className="size-4" /> {pending ? t("Sending…", "भेजा जा रहा है…", "पाठवत आहे…") : t("Send to store", "स्टोर को भेजें", "स्टोअरला पाठवा")}
      </button>
    </form>
  );
}
