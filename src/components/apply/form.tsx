"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { PillLink, pill } from "@/components/site/ui";

export type Issue = { field: string; message: string };

/** Sends one step of a form, then moves on. Keeps what was typed if anything goes wrong. */
export function useStep(endpoint: string) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [issues, setIssues] = useState<Issue[]>([]);

  const send = async (payload: Record<string, unknown>, next: (data: Record<string, unknown> | undefined) => string) => {
    setBusy(true);
    setIssues([]);
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const body = await res.json();
      if (!res.ok || !body?.success) {
        setIssues(body?.issues?.length ? body.issues : [{ field: "form", message: body?.error || "This step could not be saved. Try again." }]);
        setBusy(false);
        return;
      }
      router.push(next(body.data));
      router.refresh();
    } catch {
      setIssues([{ field: "form", message: "This step could not be saved. Check your connection and try again." }]);
      setBusy(false);
    }
  };

  return { busy, issues, send };
}

export function Issues({ issues, fields = [] }: { issues: Issue[]; /** Fields that show their own message. */ fields?: string[] }) {
  const rest = issues.filter((i) => !fields.includes(i.field));
  if (rest.length === 0) return null;
  return (
    <div role="alert" className="mt-5 rounded-[6px] bg-[#fde8e8] px-4 py-3 text-[0.9375rem] text-[#991b1b]">
      {rest.map((i) => (
        <p key={i.message}>{i.message}</p>
      ))}
    </div>
  );
}

export function StepActions({ back, busy, disabled, label = "Save and continue" }: { back?: string; busy: boolean; disabled?: boolean; label?: string }) {
  return (
    <div className="mt-7 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
      {back ? (
        <PillLink href={back} variant="outline">
          Back
        </PillLink>
      ) : (
        <span />
      )}
      <button type="submit" disabled={busy || disabled} className={`${pill.solid} cursor-pointer`}>
        {busy ? "Saving…" : label}
      </button>
    </div>
  );
}

export function TextField({
  name,
  label,
  value,
  onChange,
  issues,
  hint,
  ...rest
}: { name: string; label: string; value: string; onChange: (v: string) => void; issues: Issue[]; hint?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "name">) {
  const issue = issues.find((i) => i.field === name);
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input id={name} name={name} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={issue ? true : undefined} aria-describedby={issue || hint ? `${name}-note` : undefined} className="field min-h-12" {...rest} />
      <FieldNote id={`${name}-note`} issue={issue} hint={hint} />
    </div>
  );
}

export function FieldNote({ id, issue, hint }: { id: string; issue?: Issue; hint?: string }) {
  if (!issue && !hint) return null;
  return (
    <p id={id} className={`mt-1.5 text-[0.875rem] ${issue ? "font-semibold text-[#991b1b]" : "text-stone"}`}>
      {issue?.message ?? hint}
    </p>
  );
}

export type Choice = { value: string; label: string; detail?: string; aside?: string };

/** One choice from a list, shown in full so that people can compare. */
export function ChoiceList({ name, legend, choices, value, onChange, children }: { name: string; legend: string; choices: Choice[]; value: string; onChange: (v: string) => void; children?: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 font-bold text-forest">{legend}</legend>
      {children}
      <div className="space-y-2.5">
        {choices.map((c) => (
          <label key={c.value} className={`flex min-h-14 cursor-pointer items-center gap-3.5 rounded-[8px] border px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-pine ${value === c.value ? "border-pine bg-mist" : "border-line hover:bg-mist/60"}`}>
            <input type="radio" name={name} required checked={value === c.value} onChange={() => onChange(c.value)} className="size-4 shrink-0 accent-[#0a6b3e]" />
            <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
              <span className="font-bold text-ink">{c.label}</span>
              {c.aside && <span className="font-semibold text-leaf">{c.aside}</span>}
              {c.detail && <span className="w-full text-[0.9375rem] text-stone">{c.detail}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
