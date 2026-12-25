"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/navigation";
import { getCurrentUser } from "@/server/auth/session";
import { toLocale } from "@/server/mail/templates";
import { markNotificationsRead, changeSubmissionStatus } from "@/server/services/submissions";

export interface WithdrawState {
  status: "idle" | "error" | "success";
  error?: "notAllowed" | "notFound" | "forbidden" | "confirm" | "signedOut";
}

/** The author withdraws their own manuscript (allowed until a decision is made). */
export async function withdrawSubmission(
  _state: WithdrawState,
  formData: FormData,
): Promise<WithdrawState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", error: "signedOut" };
  if (formData.get("confirm") !== "on") return { status: "error", error: "confirm" };
  const id = String(formData.get("id") ?? "");
  const result = await changeSubmissionStatus(user, id, "WITHDRAWN");
  if (!result.ok) return { status: "error", error: result.error };
  const locale = toLocale(String(formData.get("locale") ?? ""));
  revalidatePath(`/${locale}${routes.submissions}/${id}`);
  return { status: "success" };
}

export async function markAllNotificationsRead(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await markNotificationsRead(user.id);
  const locale = toLocale(String(formData.get("locale") ?? ""));
  revalidatePath(`/${locale}${routes.notifications}`);
}
