"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BankTransfer } from "@/components/payments/BankTransfer";
import { ChoiceList } from "./form";

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/** Bank transfer for an application or a training registration, with a choice of fee where there is more than one. */
export function PayStep({ entityType, entityId, amount, tiers = [], nextHref }: { entityType: "application" | "training_application"; entityId: string; amount: number; tiers?: Array<{ label: string; amount: number }>; nextHref: string }) {
  const router = useRouter();
  const [tier, setTier] = useState("");
  const chosen = tiers.find((t) => t.label === tier);

  return (
    <div className="space-y-7">
      {tiers.length > 0 && <ChoiceList name="fee" legend="Which fee applies to you?" value={tier} onChange={setTier} choices={tiers.map((t) => ({ value: t.label, label: t.label, aside: naira(t.amount) }))} />}
      {(tiers.length === 0 || chosen) && (
        <BankTransfer
          amountLabel={naira(chosen?.amount ?? amount)}
          getPaymentId={async () => {
            const res = await fetch("/api/payments/create", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ entityType, entityId, feeTier: chosen?.label }),
            });
            const body = await res.json();
            if (!res.ok || !body?.success) throw new Error(body?.error || "The payment could not be started. Try again.");
            return body.data.paymentId as string;
          }}
          onUploaded={() => {
            router.push(nextHref);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
