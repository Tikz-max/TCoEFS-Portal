"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "@/features/auth";
import { AuthTitle, Message, PasswordField, SubmitButton, textLink } from "./fields";

export function LoginForm({ redirect, notice }: { redirect: string | null; notice?: { tone: "info" | "success" | "error"; text: string } }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const carry = redirect ? `?redirect=${encodeURIComponent(redirect)}` : "";

  return (
    <>
      <AuthTitle title="Sign in">Pick up your application, training or online course where you left it.</AuthTitle>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const result = await signIn(email.trim(), password, { requestedRedirect: redirect });
          if (result.success && result.redirectTo) {
            router.push(result.redirectTo);
            router.refresh();
            return;
          }
          setUnverified(Boolean(result.needsVerification));
          setError(result.error || "Sign in failed. Try again.");
          setBusy(false);
        }}
      >
        {notice && !error && <Message tone={notice.tone}>{notice.text}</Message>}
        {error && (
          <Message tone="error">
            {error}{" "}
            {unverified && (
              <Link href={`/verify-email?email=${encodeURIComponent(email.trim())}${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ""}`} className="font-bold underline">
                Enter your code
              </Link>
            )}
          </Message>
        )}
        <label className="field-label">
          Email address
          <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className="field min-h-12 font-normal" />
        </label>
        <div>
          <PasswordField value={password} onChange={setPassword} />
          <p className="mt-2 text-right">
            <Link href="/forgot-password" className="inline-flex min-h-9 items-center text-[0.9375rem] font-semibold text-leaf hover:underline">
              Forgot your password?
            </Link>
          </p>
        </div>
        <SubmitButton busy={busy} busyLabel="Signing in…">
          Sign in
        </SubmitButton>
      </form>
      <p className="mt-7 border-t border-line pt-6 text-center text-stone">
        New here?{" "}
        <Link href={`/register${carry}`} className={textLink}>
          Create an account
        </Link>
      </p>
    </>
  );
}
