"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { sendEmailWithResend } from "@/lib/email/resend";
import { site } from "@/lib/site";
import { checkRateLimit, getRateLimitKey } from "@/lib/utils/rate-limit";
import { CONTACT_TOPICS } from "./topics";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  topic: z.enum(CONTACT_TOPICS),
  reference: z.string().trim().max(60).optional(),
  message: z.string().trim().min(10, "Write a little more so we can help.").max(4000, "Keep the message under 4,000 characters."),
});

export type ContactState = { status: "idle" | "sent" | "error"; error?: string; values?: Record<string, string> };

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendContactMessage(_previous: ContactState, form: FormData): Promise<ContactState> {
  const values = Object.fromEntries([...form].filter((e): e is [string, string] => typeof e[1] === "string"));
  // Hidden field that only automated senders fill in.
  if (values.website) return { status: "sent" };

  const parsed = schema.safeParse(values);
  if (!parsed.success) return { status: "error", error: parsed.error.issues[0].message, values };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(getRateLimitKey(ip, "contact"), { windowMs: 60 * 60_000, maxRequests: 5 }).allowed) {
    return { status: "error", error: `You have sent several messages already. Write to ${site.email} instead.`, values };
  }

  const { name, email, topic, reference, message } = parsed.data;
  const lines = [`Name: ${name}`, `Email: ${email}`, `Topic: ${topic}`, ...(reference ? [`Application number: ${reference}`] : [])];
  const result = await sendEmailWithResend({
    to: site.email,
    replyTo: email,
    subject: `Portal message: ${topic}`,
    text: `${lines.join("\n")}\n\n${message}`,
    html: `<p>${lines.map(escape).join("<br>")}</p><p style="white-space:pre-wrap">${escape(message)}</p>`,
  });

  if (!result.success) {
    console.error("[contact] email error:", result.error);
    return { status: "error", error: `Your message could not be sent. Write to ${site.email} instead.`, values };
  }
  return { status: "sent" };
}
