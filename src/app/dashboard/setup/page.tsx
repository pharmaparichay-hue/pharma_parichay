import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getStoreByOwner } from "@/lib/stores";
import { SETUP_STEPS, stepsDone } from "@/lib/setup";

/** Sends the owner to the first step that is not done yet. */
export default async function SetupIndex() {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (store?.status === "live") redirect("/dashboard");
  const done = stepsDone(store);
  const next = SETUP_STEPS.find((s) => !done.has(s.key)) ?? SETUP_STEPS[SETUP_STEPS.length - 1];
  redirect(`/dashboard/setup/${next.key}`);
}
