import Link from "next/link";
import { Check } from "lucide-react";
import { Progress } from "@/components/portal/ui";

export type Step = { label: string; done: boolean; open: boolean; href: string };

/** Where the applicant is in the form. A list on wide screens, a bar on phones. */
export function StepNav({ steps, current }: { steps: Step[]; current: number }) {
  return (
    <nav aria-label="Application steps" className="mb-6">
      <div className="md:hidden">
        <p className="mb-2 text-[0.9375rem] font-semibold text-stone">
          Step {current} of {steps.length}
        </p>
        <Progress value={Math.round((current / steps.length) * 100)} label="Position in the form" />
      </div>
      <ol className="hidden rounded-[8px] border border-line bg-white md:flex">
        {steps.map((s, i) => {
          const here = i + 1 === current;
          const inner = (
            <>
              <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.8125rem] font-bold ${s.done ? "bg-pine text-white" : here ? "bg-forest text-white" : "bg-cloud text-stone"}`}>
                {s.done ? <Check aria-hidden="true" className="size-4" /> : i + 1}
              </span>
              <span>
                {s.label}
                {s.done && <span className="sr-only"> (done)</span>}
              </span>
            </>
          );
          const look = `flex min-h-14 items-center justify-center gap-2.5 px-3 text-[0.9375rem] ${here ? "font-bold text-forest shadow-[inset_0_-3px_0_#0a6b3e]" : "font-medium text-stone"}`;
          return (
            <li key={s.label} className="flex-1">
              {s.open && !here ? (
                <Link href={s.href} className={`${look} hover:text-leaf`}>
                  {inner}
                </Link>
              ) : (
                <span aria-current={here ? "step" : undefined} className={look}>
                  {inner}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
