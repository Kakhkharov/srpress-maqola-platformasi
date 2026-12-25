"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { sendContactMessage, type ContactState } from "@/server/actions/contact";
import { TextAreaField, TextField } from "./field";

const errorKey = {
  required: "errorRequired",
  email: "errorEmail",
  message: "errorMessage",
} as const;

/** Contact form (reference "/contactUs"): two-column fields, required name, email, message. */
export function ContactForm() {
  const t = useTranslations("Contact");
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, {
    status: "idle",
  });
  const error = (field: "name" | "email" | "message") => {
    const code = state.errors?.[field];
    return code ? t(errorKey[code]) : undefined;
  };
  const value = (field: string) => state.values?.[field];

  if (state.status === "success") {
    return (
      <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
        {t("success")}
      </p>
    );
  }

  return (
    <form action={action} noValidate className="grid gap-x-7.5 gap-y-4 sm:grid-cols-2">
      <TextField
        id="contact-name"
        name="name"
        label={t("name")}
        placeholder={t("namePlaceholder")}
        autoComplete="name"
        required
        requiredLabel={t("required")}
        defaultValue={value("name")}
        error={error("name")}
      />
      <TextField
        id="contact-email"
        name="email"
        type="email"
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        autoComplete="email"
        required
        requiredLabel={t("required")}
        defaultValue={value("email")}
        error={error("email")}
      />
      <TextField
        id="contact-phone"
        name="phone"
        type="tel"
        label={t("phone")}
        placeholder={t("phonePlaceholder")}
        autoComplete="tel"
        defaultValue={value("phone")}
      />
      <TextField
        id="contact-subject"
        name="subject"
        label={t("subject")}
        placeholder={t("subjectPlaceholder")}
        defaultValue={value("subject")}
      />
      <div className="sm:col-span-2">
        <TextAreaField
          id="contact-message"
          name="message"
          label={t("message")}
          placeholder={t("messagePlaceholder")}
          rows={4}
          required
          requiredLabel={t("required")}
          defaultValue={value("message")}
          error={error("message")}
        />
      </div>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state.status === "error" && !state.errors && (
        <p role="alert" className="text-danger sm:col-span-2">
          {t("errorGeneric")}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn min-w-40 font-medium">
          {pending ? t("sending") : t("send")}
        </button>
      </div>
    </form>
  );
}
