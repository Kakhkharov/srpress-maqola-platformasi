"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { consume, limits } from "@/server/auth/rate-limit";
import { getDb } from "@/server/db";

/**
 * Contact form handler: validates and stores the message in the ContactMessage table.
 * Editors read them in the admin panel (Phase 14).
 */
const schema = z.object({
  name: z.string().trim().min(1, "required").max(200),
  email: z.string().trim().min(1, "required").email("email").max(320),
  phone: z.string().trim().max(50).optional().default(""),
  subject: z.string().trim().max(300).optional().default(""),
  message: z.string().trim().min(1, "required").min(10, "message").max(5000),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

export type ContactField = "name" | "email" | "message";

export interface ContactState {
  status: "idle" | "success" | "error";
  errors?: Partial<Record<ContactField, "required" | "email" | "message">>;
  values?: Record<string, string>;
}

export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values = Object.fromEntries(
    ["name", "email", "phone", "subject", "message", "website"].map((key) => [
      key,
      String(formData.get(key) ?? ""),
    ]),
  );
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const errors: ContactState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if ((field === "name" || field === "email" || field === "message") && !errors[field]) {
        errors[field] = issue.message as "required" | "email" | "message";
      }
    }
    if (Object.keys(errors).length === 0) return { status: "error", values };
    return { status: "error", errors, values };
  }

  // Ten messages an hour per address keep the inbox usable (same IP source as sign-in limits).
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown";
  if (!(await consume(`contact:ip:${ip}`, limits.contactIp))) return { status: "error", values };

  try {
    const { website: _honeypot, ...message } = parsed.data;
    void _honeypot;
    await getDb().contactMessage.create({
      data: {
        name: message.name,
        email: message.email,
        phone: message.phone || null,
        subject: message.subject || null,
        message: message.message,
      },
    });
  } catch {
    return { status: "error", values };
  }
  return { status: "success" };
}
