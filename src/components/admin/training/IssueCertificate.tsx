"use client";

import { ActionNote, call, small, useAction } from "../kit";

export function IssueCertificate({ registrationId, name }: { registrationId: string; name: string }) {
  const { busy, note, run } = useAction();
  return (
    <>
      <button type="button" disabled={!!busy} aria-label={`Issue certificate to ${name}`} className={small.solid} onClick={() => run("issue", () => call("/api/admin/training/registrations", "POST", { action: "certificate", registrationId }))}>
        {busy ? "Issuing…" : "Issue certificate"}
      </button>
      <ActionNote note={note} />
    </>
  );
}
