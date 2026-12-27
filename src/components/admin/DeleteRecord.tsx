"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ActionNote, call, ConfirmDialog, small, useAction, type Confirmation } from "./kit";

export function DeleteRecord({ url, name, backTo, label = "Delete" }: { url: string; name: string; /** Where to go when the page of the record itself disappears. */ backTo?: string; label?: string }) {
  const router = useRouter();
  const { busy, note, run } = useAction();
  const [ask, setAsk] = useState<Confirmation | null>(null);
  return (
    <>
      <button
        type="button"
        disabled={!!busy}
        aria-label={`Delete ${name}`}
        className={small.danger}
        onClick={() =>
          setAsk({
            title: `Delete “${name}”?`,
            text: "This cannot be undone.",
            label: "Delete",
            danger: true,
            run: () =>
              run("delete", async () => {
                await call(url, "DELETE");
                if (backTo) router.push(backTo);
              }),
          })
        }
      >
        {label}
      </button>
      <ActionNote note={note} />
      <ConfirmDialog ask={ask} busy={!!busy} onClose={() => setAsk(null)} />
    </>
  );
}
