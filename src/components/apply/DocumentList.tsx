"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

const TYPES = ["application/pdf", "image/jpeg", "image/png"];
type Item = { type: string; label: string; uploaded: boolean };

/** Required documents, each with its own upload. Read only once the application is sent. */
export function DocumentList({ items, locked = false }: { items: Item[]; locked?: boolean }) {
  const router = useRouter();
  const [done, setDone] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState<{ type: string; message: string } | null>(null);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  const upload = async (type: string, file: File) => {
    setError(null);
    if (!TYPES.includes(file.type)) return setError({ type, message: "Use a PDF, JPG or PNG file." });
    if (file.size > 10 * 1024 * 1024) return setError({ type, message: "The file must be 10 MB or smaller." });
    setBusy(type);
    try {
      const form = new FormData();
      form.set("documentType", type);
      form.set("file", file);
      const res = await fetch("/api/applicant/documents/upload", { method: "POST", body: form });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success) throw new Error(body?.error || "The file could not be uploaded. Try again.");
      setDone((d) => [...d, type]);
      router.refresh();
    } catch (e) {
      setError({ type, message: e instanceof Error ? e.message : "The file could not be uploaded. Try again." });
    } finally {
      setBusy("");
    }
  };

  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item) => {
        const uploaded = item.uploaded || done.includes(item.type);
        return (
          <li key={item.type} className="py-4">
            <div className="flex items-center justify-between gap-4">
              <span className="flex min-w-0 items-center gap-3">
                {uploaded ? <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-pine" /> : <Circle aria-hidden="true" className="size-5 shrink-0 text-[#a9b8b0]" />}
                <span>
                  <span className="block font-bold text-ink">{item.label}</span>
                  <span className="block text-[0.9375rem] text-stone">{uploaded ? "Uploaded" : "Not uploaded yet"}</span>
                </span>
              </span>
              {!locked && (
                <>
                  <button
                    type="button"
                    onClick={() => inputs.current[item.type]?.click()}
                    disabled={busy !== ""}
                    aria-label={`${uploaded ? "Replace" : "Upload"} ${item.label}`}
                    className={`min-h-11 cursor-pointer shrink-0 rounded-full border-2 border-leaf px-5 sm:px-6 text-[0.9375rem] font-bold disabled:cursor-not-allowed disabled:opacity-60 ${uploaded ? "text-leaf hover:bg-mist" : "bg-leaf text-white hover:border-pine hover:bg-pine"}`}
                  >
                    {busy === item.type ? "Uploading…" : uploaded ? "Replace" : "Upload"}
                  </button>
                  <input
                    ref={(el) => {
                      inputs.current[item.type] = el;
                    }}
                    type="file"
                    accept={TYPES.join(",")}
                    aria-label={item.label}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) void upload(item.type, file);
                    }}
                  />
                </>
              )}
            </div>
            {error?.type === item.type && (
              <p role="alert" className="mt-3 rounded-[6px] bg-[#fde8e8] px-4 py-3 text-[0.9375rem] text-[#991b1b]">
                {error.message}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
