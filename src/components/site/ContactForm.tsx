"use client";

import { useActionState } from "react";
import { sendContactMessage, type ContactState } from "@/features/contact/actions";
import { CONTACT_TOPICS } from "@/features/contact/topics";
import { pill } from "./ui";

export function ContactForm() {
  const [state, action, busy] = useActionState<ContactState, FormData>(sendContactMessage, { status: "idle" });
  const v = state.values ?? {};

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-[8px] bg-mist p-8">
        <h2 className="text-[1.375rem] font-bold text-forest">Message sent</h2>
        <p className="mt-2 leading-relaxed text-stone">The Centre will reply to the email address you gave.</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field-label">
          Your name
          <input name="name" defaultValue={v.name} autoComplete="name" required className="field min-h-12 font-normal" />
        </label>
        <label className="field-label">
          Email address
          <input type="email" name="email" defaultValue={v.email} autoComplete="email" required className="field min-h-12 font-normal" />
        </label>
        <label className="field-label">
          Topic
          <select key={v.topic} name="topic" defaultValue={v.topic ?? CONTACT_TOPICS[0]} className="field min-h-12 font-normal">
            {CONTACT_TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Application number (if you have one)
          <input name="reference" defaultValue={v.reference} className="field min-h-12 font-normal" />
        </label>
      </div>
      <label className="field-label">
        Message
        <textarea name="message" defaultValue={v.message} rows={6} required maxLength={4000} className="field font-normal" />
      </label>
      <label className="hidden" aria-hidden="true">
        Leave this empty
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {state.error && (
        <p role="alert" className="rounded-[6px] bg-[#fde8e8] px-4 py-3 text-[0.9375rem] text-[#991b1b]">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={busy} className={`${pill.solid} cursor-pointer max-sm:w-full`}>
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
