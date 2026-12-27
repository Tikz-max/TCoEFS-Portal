"use client";

import { useState } from "react";
import { ActionNote, call, ConfirmDialog, small, useAction, type Confirmation } from "./kit";

export function ApproveCoordinator({ userId, name }: { userId: string; name: string }) {
  const { busy, note, run } = useAction();
  const [ask, setAsk] = useState<Confirmation | null>(null);
  return (
    <>
      <button
        type="button"
        disabled={!!busy}
        className={small.solid}
        onClick={() =>
          setAsk({
            title: `Approve ${name}?`,
            text: "They will be able to sign in and manage courses.",
            label: "Approve",
            run: () => run("approve", () => call(`/api/admin/coordinators/${userId}/verify`, "POST")),
          })
        }
      >
        Approve
      </button>
      <ActionNote note={note} />
      <ConfirmDialog ask={ask} busy={!!busy} onClose={() => setAsk(null)} />
    </>
  );
}
