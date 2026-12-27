"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signUp } from "@/features/auth";
import type { UserRole } from "@/lib/contracts/status";
import { AuthTitle, Message, PasswordField, SubmitButton, textLink } from "./fields";

export type Track = "postgraduate" | "training" | "elearning";

const TRACKS: Array<{ id: Track; title: string; text: string }> = [
  { id: "postgraduate", title: "Apply for a postgraduate programme", text: "Send your application and documents online." },
  { id: "training", title: "Join a training course", text: "Register for short courses and workshops." },
  { id: "elearning", title: "Learn online", text: "Take online courses at your own pace." },
];

const COORDINATOR: Record<"training" | "elearning", { title: string; text: string; role: UserRole }> = {
  training: { title: "Training coordinator account", text: "For staff who manage training courses.", role: "training_coordinator" },
  elearning: { title: "E-learning coordinator account", text: "For staff who manage online courses.", role: "e_learning_coordinator" },
};

export function RegisterForm({ redirect = null, initialTrack = "postgraduate", coordinator }: { redirect?: string | null; initialTrack?: Track; coordinator?: "training" | "elearning" }) {
  const router = useRouter();
  const [track, setTrack] = useState<Track>(coordinator ?? initialTrack);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const staff = coordinator ? COORDINATOR[coordinator] : null;

  const text = (key: "firstName" | "lastName" | "email" | "phone", label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="field-label">
      {label}
      <input name={key} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} className="field min-h-12 font-normal" {...props} />
    </label>
  );

  return (
    <>
      <AuthTitle title={staff?.title ?? "Create your account"}>
        {staff ? `${staff.text} An administrator approves each account before it can be used.` : "One account covers applications, training and online courses."}
      </AuthTitle>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const email = form.email.trim();
          const result = await signUp(email, form.password, form.firstName.trim(), form.lastName.trim(), form.phone.trim() || null, staff?.role ?? "participant", track, {
            requestedRedirect: redirect,
          });
          if (result.success) {
            const params = new URLSearchParams({ email });
            if (result.redirectTo) params.set("redirect", result.redirectTo);
            router.push(`/verify-email?${params}`);
            return;
          }
          setError(result.error || "Your account could not be created. Try again.");
          setBusy(false);
        }}
      >
        {!staff && (
          <fieldset>
            <legend className="field-label">What brings you here first?</legend>
            <div className="mt-2 divide-y divide-line rounded-[6px] border border-line">
              {TRACKS.map((t) => (
                <label key={t.id} className={`flex cursor-pointer items-start gap-3 px-4 py-3 first:rounded-t-[5px] last:rounded-b-[5px] has-focus-visible:outline-2 has-focus-visible:outline-pine ${track === t.id ? "bg-mist" : "hover:bg-mist/60"}`}>
                  <input type="radio" name="track" checked={track === t.id} onChange={() => setTrack(t.id)} className="mt-1 size-4 accent-[#0a6b3e]" />
                  <span>
                    <span className="block font-bold leading-snug text-forest">{t.title}</span>
                    <span className="block text-[0.875rem] text-stone">{t.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          {text("firstName", "First name", { autoComplete: "given-name", required: true })}
          {text("lastName", "Last name", { autoComplete: "family-name", required: true })}
        </div>
        {text("email", "Email address", { type: "email", autoComplete: "email", required: true })}
        {text("phone", "Phone number (optional)", { type: "tel", autoComplete: "tel" })}
        <PasswordField isNew value={form.password} onChange={(password) => setForm((f) => ({ ...f, password }))} />
        {error && <Message tone="error">{error}</Message>}
        <SubmitButton busy={busy} busyLabel="Creating your account…">
          Create account
        </SubmitButton>
      </form>
      <p className="mt-7 border-t border-line pt-6 text-center text-stone">
        Have an account?{" "}
        <Link href={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`} className={textLink}>
          Sign in
        </Link>
      </p>
    </>
  );
}
