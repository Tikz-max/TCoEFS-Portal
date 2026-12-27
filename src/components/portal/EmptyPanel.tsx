import type { ReactNode } from "react";
import { PillLink } from "@/components/site/ui";

/** What to show when there is nothing yet: says why, and where to go. */
export function EmptyPanel({ title, children, action }: { title: string; children?: ReactNode; action?: { label: string; href: string } }) {
  return (
    <section className="rounded-[8px] border border-line bg-white px-6 py-12 text-center">
      <h2 className="text-[1.1875rem] font-bold text-forest">{title}</h2>
      {children && <p className="mx-auto mt-2 max-w-lg leading-relaxed text-stone">{children}</p>}
      {action && (
        <PillLink href={action.href} className="mt-6">
          {action.label}
        </PillLink>
      )}
    </section>
  );
}
