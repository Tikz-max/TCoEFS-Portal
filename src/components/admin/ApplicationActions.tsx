"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { ActionNote, call, ConfirmDialog, small, useAction, type Confirmation } from "./kit";

/** Opens a private file through a short-lived link. */
export function OpenDocument({ url, field, label, text = "Open" }: { url: string; field: string; label: string; text?: string }) {
  const { busy, note, run } = useAction();
  return (
    <span className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={!!busy}
        aria-label={`Open ${label}`}
        className={small.outline}
        onClick={() => {
          // The tab opens during the click, because browsers block one opened later.
          const tab = window.open("", "_blank");
          void run("open", async () => {
            try {
              const link = (await call<Record<string, string>>(url))[field];
              if (tab) {
                tab.opener = null;
                tab.location.href = link;
              } else window.location.href = link;
            } catch (e) {
              tab?.close();
              throw e;
            }
          });
        }}
      >
        {busy ? "Opening…" : text} <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </button>
      <ActionNote note={note} />
    </span>
  );
}

export function ApplicationDecision({ id, name, programme, finished }: { id: string; name: string; programme: string; finished: boolean }) {
  const { busy, note, run } = useAction();
  const [ask, setAsk] = useState<Confirmation | null>(null);
  const decide = (action: "approve" | "reject", reason?: string) => run(action, () => call("/api/admin/applications", "POST", { action, applicationId: id, reason }));
  return (
    <div className="space-y-4">
      {!finished && <p className="leading-relaxed text-stone">This application is not finished. The applicant can still change it.</p>}
      <div className="flex flex-wrap gap-2.5">
        <button type="button" className={small.solid} disabled={!!busy} onClick={() => setAsk({ title: `Approve ${name}?`, text: `For ${programme}. They see this on their dashboard straight away.`, label: "Approve", run: () => decide("approve") })}>
          Approve
        </button>
        <button type="button" className={small.danger} disabled={!!busy} onClick={() => setAsk({ title: `Turn down ${name}?`, text: `For ${programme}. This cannot be undone, but they can apply again.`, label: "Turn down", danger: true, reason: "The applicant reads this on their dashboard.", run: (reason) => decide("reject", reason) })}>
          Turn down
        </button>
      </div>
      <ActionNote note={note} />
      <ConfirmDialog ask={ask} busy={!!busy} onClose={() => setAsk(null)} />
    </div>
  );
}
