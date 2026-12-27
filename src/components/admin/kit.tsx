"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { pill } from "@/components/site/ui";

const SMALL = "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 text-[0.875rem] font-bold disabled:cursor-not-allowed disabled:opacity-50";
export const small = {
  solid: `${SMALL} bg-leaf text-white hover:bg-pine`,
  outline: `${SMALL} border border-[#b4c1ba] bg-white text-leaf hover:bg-mist`,
  danger: `${SMALL} border border-[#e3b9b9] bg-white text-[#991b1b] hover:bg-[#fde8e8]`,
};

/** Calls one of the portal's own endpoints and returns its data, or throws its message. */
export async function call<T = unknown>(url: string, method: "GET" | "POST" | "PATCH" | "DELETE" = "GET", body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(url, {
    method,
    cache: "no-store",
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw new Error(json?.error || "That did not work. Try again.");
  return json.data as T;
}

/** Runs an action, says how it went, and reloads the page's data. */
export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const run = async (key: string, action: () => Promise<unknown>, done?: string): Promise<boolean> => {
    setBusy(key);
    setNote(null);
    try {
      await action();
      if (done) setNote({ ok: true, text: done });
      router.refresh();
      return true;
    } catch (e) {
      setNote({ ok: false, text: e instanceof Error ? e.message : "That did not work. Try again." });
      return false;
    } finally {
      setBusy("");
    }
  };
  return { busy, note, run };
}

export function ActionNote({ note }: { note: { ok: boolean; text: string } | null }) {
  if (!note) return null;
  return (
    <p role={note.ok ? "status" : "alert"} className={`rounded-[6px] px-4 py-3 text-[0.9375rem] ${note.ok ? "bg-[#dcf2e4] text-[#14613a]" : "bg-[#fde8e8] text-[#991b1b]"}`}>
      {note.text}
    </p>
  );
}

export type Confirmation = { title: string; text: string; label: string; danger?: boolean; /** Ask for a reason, and say who will read it. */ reason?: string; run: (reason: string) => Promise<boolean> };

/** Asks before anything that cannot be taken back. */
export function ConfirmDialog({ ask, busy, onClose }: { ask: Confirmation | null; busy: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  useEffect(() => {
    if (ask) {
      setReason("");
      ref.current?.showModal();
    } else ref.current?.close();
  }, [ask]);

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-[8px] bg-white p-6 text-ink shadow-[0_30px_80px_-20px_rgb(12_31_22_/_0.5)] backdrop:bg-forest/50 sm:p-7">
      {ask && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await ask.run(reason.trim());
            onClose();
          }}
        >
          <h2 className="text-[1.25rem] font-bold text-forest">{ask.title}</h2>
          <p className="mt-2 leading-relaxed text-stone">{ask.text}</p>
          {ask.reason && (
            <div className="mt-5">
              <label htmlFor="confirm-reason" className="field-label">
                Reason
              </label>
              <textarea id="confirm-reason" rows={4} required value={reason} onChange={(e) => setReason(e.target.value)} className="field resize-y" />
              <p className="mt-1.5 text-[0.875rem] text-stone">{ask.reason}</p>
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={onClose} className={small.outline}>
              Cancel
            </button>
            <button type="submit" disabled={busy || (!!ask.reason && !reason.trim())} className={ask.danger ? `${SMALL} bg-[#991b1b] text-white hover:bg-[#7a1717]` : small.solid}>
              {busy ? "Working…" : ask.label}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "number" | "email" | "tel" | "url" | "area" | "select";
  options?: Array<[value: string, label: string]>;
  hint?: string;
  required?: boolean;
  rows?: number;
  wide?: boolean;
  /** Leaves the field out for some values of the form. */
  when?: (values: Record<string, string>) => boolean;
};

/** A labelled form from a list of fields. */
export function RecordForm({ fields, initial, submitLabel, onSubmit, children }: { fields: FieldSpec[]; initial: Record<string, string>; submitLabel: string; onSubmit: (values: Record<string, string>) => Promise<unknown>; children?: ReactNode }) {
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const router = useRouter();

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setNote(null);
        try {
          await onSubmit(values);
          setNote({ ok: true, text: "Saved." });
          router.refresh();
        } catch (err) {
          setNote({ ok: false, text: err instanceof Error ? err.message : "That could not be saved. Try again." });
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="grid gap-x-5 gap-y-5 md:grid-cols-2">
        {fields
          .filter((f) => !f.when || f.when(values))
          .map((f) => {
            const id = `f-${f.name}`;
            const common = {
              id,
              name: f.name,
              required: f.required,
              value: values[f.name] ?? "",
              "aria-describedby": f.hint ? `${id}-hint` : undefined,
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [f.name]: e.target.value })),
            };
            return (
              <div key={f.name} className={f.wide || f.type === "area" ? "md:col-span-2" : ""}>
                <label htmlFor={id} className="field-label">
                  {f.label}
                </label>
                {f.type === "area" ? (
                  <textarea {...common} rows={f.rows ?? 4} className="field resize-y" />
                ) : f.type === "select" ? (
                  <select {...common} className="field min-h-12">
                    {f.options?.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input {...common} type={f.type === "number" ? "text" : (f.type ?? "text")} inputMode={f.type === "number" ? "numeric" : undefined} pattern={f.type === "number" ? "[0-9]*" : undefined} className="field min-h-12" />
                )}
                {f.hint && (
                  <p id={`${id}-hint`} className="mt-1.5 text-[0.875rem] text-stone">
                    {f.hint}
                  </p>
                )}
              </div>
            );
          })}
      </div>
      {children}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className={`${pill.solid} cursor-pointer max-sm:w-full`}>
          {busy ? "Saving…" : submitLabel}
        </button>
        <ActionNote note={note} />
      </div>
    </form>
  );
}

export const lines = (value: string) =>
  value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
