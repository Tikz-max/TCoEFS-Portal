import Link from "next/link";
import type { ReactNode } from "react";

/** What was entered in each step, with a way back while it can still change. */
export function Summary({ rows }: { rows: Array<{ label: string; value: ReactNode; editHref?: string }> }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {rows.map((r) => (
        <div key={r.label} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)_auto]">
          <dt className="text-stone">{r.label}</dt>
          <dd className="whitespace-pre-line font-medium text-ink [overflow-wrap:anywhere]">{r.value}</dd>
          {r.editHref && (
            <dd>
              <Link href={r.editHref} className="font-bold text-leaf underline underline-offset-4" aria-label={`Change ${r.label.toLowerCase()}`}>
                Change
              </Link>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
