import { CircleAlert, CircleCheck } from "lucide-react";

export function FormMessage({ error, ok }: { error?: string; ok?: string }) {
  if (error) {
    return (
      <p role="alert" className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
        <CircleAlert className="mt-0.5 size-4 shrink-0" /> {error}
      </p>
    );
  }
  if (ok) {
    return (
      <p role="status" className="flex gap-2 rounded-xl border border-brand/30 bg-brand-soft p-3 text-sm text-brand-deep">
        <CircleCheck className="mt-0.5 size-4 shrink-0" /> {ok}
      </p>
    );
  }
  return null;
}
