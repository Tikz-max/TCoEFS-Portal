"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BankTransfer } from "@/components/payments/BankTransfer";
import { PillLink, pill } from "@/components/site/ui";

type Props = {
  courseId: string;
  slug: string;
  state: "free_available" | "payment_required" | "payment_pending" | "payment_rejected" | "active" | "completed";
  signedIn: boolean;
  amountLabel: string;
  paymentId: string | null;
  adminNotes: string | null;
  firstModuleId: string | null;
};

/** The way into a course: enrol, pay, wait, continue, or collect the certificate. */
export function CourseAccess({ courseId, slug, state, signedIn, amountLabel, paymentId, adminNotes, firstModuleId }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const here = encodeURIComponent(`/elearning/${slug}`);

  if (!signedIn) {
    return (
      <div className="mt-6 space-y-4 text-center">
        <PillLink href={`/register?for=elearning&redirect=${here}`} className="w-full">
          Create an account to enrol
        </PillLink>
        <p className="text-[0.9375rem] text-stone">
          Have an account?{" "}
          <a href={`/login?redirect=${here}`} className="font-bold text-leaf underline underline-offset-4">
            Sign in
          </a>
        </p>
      </div>
    );
  }

  const enrol = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/elearning/courses/${courseId}/enroll`, { method: "POST" });
      const body = await res.json();
      if (!res.ok || !body?.success) throw new Error(body?.error || "You could not be enrolled. Try again.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "You could not be enrolled. Try again.");
    } finally {
      setBusy(false);
    }
  };

  if (state === "completed") {
    return (
      <PillLink href="/elearning/certificates" className="mt-6 w-full">
        Open my certificate
      </PillLink>
    );
  }
  if (state === "active") {
    return firstModuleId ? (
      <PillLink href={`/elearning/course/${courseId}`} className="mt-6 w-full">
        Continue learning
      </PillLink>
    ) : (
      <p className="mt-6 text-stone">You are enrolled. The first module has not been published yet.</p>
    );
  }
  if (state === "payment_pending") {
    return (
      <p className="mt-6 rounded-[6px] bg-[#e3eef7] px-4 py-3 text-[0.9375rem] leading-relaxed text-[#1d4f7c]">
        Your receipt is being checked. The course opens here and on your dashboard once the payment is approved.
      </p>
    );
  }

  return (
    <div className="mt-6">
      {state === "payment_rejected" && (
        <p className="mb-5 rounded-[6px] bg-[#fde8e8] px-4 py-3 text-[0.9375rem] leading-relaxed text-[#991b1b]">
          Your last receipt was not approved. {adminNotes}
        </p>
      )}
      {paymentId ? (
        <BankTransfer amountLabel={amountLabel} getPaymentId={async () => paymentId} onUploaded={() => router.refresh()} />
      ) : (
        <button type="button" onClick={enrol} disabled={busy} className={`${pill.solid} w-full cursor-pointer`}>
          {busy ? "Enrolling…" : state === "free_available" ? "Enrol for free" : "Enrol and pay"}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-[6px] bg-[#fde8e8] px-4 py-3 text-[0.9375rem] text-[#991b1b]">
          {error}
        </p>
      )}
    </div>
  );
}
