"use client";

import { useState } from "react";
import { ActionNote, call, ConfirmDialog, small, useAction, type Confirmation } from "../kit";

export function RegistrationDecision({ id, name, course, paid }: { id: string; name: string; course: string; paid: boolean }) {
  const { busy, note, run } = useAction();
  const [ask, setAsk] = useState<Confirmation | null>(null);
  const decide = (action: "confirm" | "reject", reason?: string) => run(action, () => call("/api/admin/training/registrations", "POST", { action, registrationId: id, reason }));
  return (
    <>
      <button type="button" disabled={!!busy} className={small.solid} aria-label={`Confirm ${name}`} onClick={() => setAsk({ title: `Confirm ${name}?`, text: `${course}. ${paid ? "The fee is paid." : "The fee has not been approved yet."} They see the schedule and materials once confirmed.`, label: "Confirm place", run: () => decide("confirm") })}>
        Confirm place
      </button>
      <button type="button" disabled={!!busy} className={small.danger} aria-label={`Turn down ${name}`} onClick={() => setAsk({ title: `Turn down ${name}?`, text: `${course}. This cannot be undone.`, label: "Turn down", danger: true, reason: "The participant reads this on their dashboard.", run: (reason) => decide("reject", reason) })}>
        Turn down
      </button>
      <ActionNote note={note} />
      <ConfirmDialog ask={ask} busy={!!busy} onClose={() => setAsk(null)} />
    </>
  );
}
