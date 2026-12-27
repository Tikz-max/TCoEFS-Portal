"use client";

import { useState } from "react";
import { ActionNote, call, ConfirmDialog, small, useAction, type Confirmation } from "./kit";

export function PaymentDecision({ id, name, what }: { id: string; name: string; what: string }) {
  const { busy, note, run } = useAction();
  const [ask, setAsk] = useState<Confirmation | null>(null);
  return (
    <>
      <button type="button" disabled={!!busy} className={small.solid} aria-label={`Approve payment from ${name}`} onClick={() => setAsk({ title: "Approve this payment?", text: `${name}, ${what}. They get an email to say it is approved.`, label: "Approve", run: () => run("approve", () => call(`/api/admin/payments/${id}/approve`, "POST", {})) })}>
        Approve
      </button>
      <button
        type="button"
        disabled={!!busy}
        className={small.danger}
        aria-label={`Do not accept payment from ${name}`}
        onClick={() => setAsk({ title: "Do not accept this receipt?", text: `${name}, ${what}. They can upload another one.`, label: "Do not accept", danger: true, reason: `${name} gets this by email and sees it in the portal.`, run: (reason) => run("reject", () => call(`/api/admin/payments/${id}/reject`, "POST", { reason })) })}
      >
        Not accepted
      </button>
      <ActionNote note={note} />
      <ConfirmDialog ask={ask} busy={!!busy} onClose={() => setAsk(null)} />
    </>
  );
}
