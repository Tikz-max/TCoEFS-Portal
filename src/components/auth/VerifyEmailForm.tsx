"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { resendVerificationEmail, verifySignupCode } from "@/features/auth";
import { AuthTitle, Message, SubmitButton, textLink } from "./fields";

export function VerifyEmailForm({ email, redirect }: { email: string; redirect: string | null }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [note, setNote] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  if (!email) {
    return (
      <AuthTitle title="Confirm your email">
        Start from the{" "}
        <Link href="/register" className={textLink}>
          registration page
        </Link>{" "}
        so we know which address to confirm.
      </AuthTitle>
    );
  }

  return (
    <>
      <AuthTitle title="Check your email">
        We sent a code to <strong className="text-ink [overflow-wrap:anywhere]">{email}</strong>. Enter it here, or press the link in the email.
      </AuthTitle>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setNote(null);
          const result = await verifySignupCode(email, code.trim(), { requestedRedirect: redirect });
          if (result.success) {
            router.push(result.redirectTo || "/");
            router.refresh();
            return;
          }
          setNote({ tone: "error", text: result.error || "That code did not work. Check it and try again." });
          setBusy(false);
        }}
      >
        <label className="field-label">
          Code from the email
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\s/g, ""))}
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={10}
            className="field min-h-14 font-mono text-[1.375rem]! tracking-[0.3em]"
          />
        </label>
        {note && <Message tone={note.tone}>{note.text}</Message>}
        <SubmitButton busy={busy} busyLabel="Confirming…">
          Confirm email
        </SubmitButton>
      </form>
      <p className="mt-7 border-t border-line pt-6 text-center text-stone">
        Nothing yet? Look in your spam folder, or{" "}
        <button
          type="button"
          disabled={resending}
          onClick={async () => {
            setResending(true);
            setNote(null);
            const result = await resendVerificationEmail(email);
            setNote(result.success ? { tone: "success", text: "A new code is on its way." } : { tone: "error", text: result.error || "A new code could not be sent." });
            setResending(false);
          }}
          className={`${textLink} cursor-pointer disabled:opacity-60`}
        >
          {resending ? "sending…" : "send a new code"}
        </button>
      </p>
    </>
  );
}
