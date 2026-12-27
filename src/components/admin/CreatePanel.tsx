import type { ReactNode } from "react";
import { Plus } from "lucide-react";

/** A form for a new record that stays folded until it is wanted. */
export function CreatePanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group mb-6 rounded-[8px] border border-line bg-white">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 font-bold text-leaf sm:px-6 [&::-webkit-details-marker]:hidden">
        <Plus aria-hidden="true" className="size-5 transition-transform group-open:rotate-45" />
        {label}
      </summary>
      <div className="border-t border-line p-5 sm:p-6">{children}</div>
    </details>
  );
}
