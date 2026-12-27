"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { completePasswordReset, resetPassword } from "@/features/auth";
import { AuthTitle, Message, PasswordField, SubmitButton, textLink } from "./fields";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <>
      <AuthTitle title={sent ? "Check your email" : "Reset your password"}>
        {sent ? "If an account uses this address, a reset link is on its way. Look in your spam folder too." : "Enter the email address you registered with. We will send you a link to set a new password."}
      </AuthTitle>
      {!sent && (
        <form
          className="space-y-5"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const result = await resetPassword(email.trim());
            if (result.success) setSent(true);
            else setError(result.error || "The reset email could not be sent.");
            setBusy(false);
          }}
        >
          <label className="field-label">
            Email address
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className="field min-h-12 font-normal" />
          </label>
          {error && <Message tone="error">{error}</Message>}
          <SubmitButton busy={busy} busyLabel="Sending…">
            Send reset link
          </SubmitButton>
        </form>
      )}
      <p className="mt-7 border-t border-line pt-6 text-center">
        <Link href="/login" className={textLink}>
          Back to sign in
        </Link>
      </p>
    </>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <AuthTitle title="Set a new password">
        Open this page from the link in your reset email, or{" "}
        <Link href="/forgot-password" className={textLink}>
          ask for a new link
        </Link>
        .
      </AuthTitle>
    );
  }

  return (
    <>
      <AuthTitle title="Set a new password">You will use it the next time you sign in.</AuthTitle>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const result = await completePasswordReset(token, password);
          if (result.success) {
            router.push("/login?reset=1");
            return;
          }
          setError(result.error || "Your password could not be changed.");
          setBusy(false);
        }}
      >
        <PasswordField isNew label="New password" value={password} onChange={setPassword} />
        {error && (
          <Message tone="error">
            {error}{" "}
            <Link href="/forgot-password" className="font-bold underline">
              Get a new link
            </Link>
          </Message>
        )}
        <SubmitButton busy={busy} busyLabel="Saving…">
          Save new password
        </SubmitButton>
      </form>
    </>
  );
}
