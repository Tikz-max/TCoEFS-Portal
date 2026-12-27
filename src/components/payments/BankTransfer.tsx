"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, FileUp } from "lucide-react";
import { Facts, pill } from "@/components/site/ui";

const TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_BYTES = 10 * 1024 * 1024;

type Bank = { bankName: string; accountNumber: string; accountName: string };

/** Bank details with a copy button, then the receipt upload. */
export function BankTransfer({
  amountLabel,
  getPaymentId,
  onUploaded,
}: {
  amountLabel: string;
  /** Returns the payment record to attach the receipt to, creating it if needed. */
  getPaymentId: () => Promise<string>;
  onUploaded: () => void;
}) {
  const [bank, setBank] = useState<Bank | null>(null);
  const [bankFailed, setBankFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/payments/bank-details")
      .then((r) => r.json())
      .then((body) => {
        if (!live) return;
        if (body?.success && body.data?.accountNumber) setBank(body.data as Bank);
        else setBankFailed(true);
      })
      .catch(() => live && setBankFailed(true));
    return () => {
      live = false;
    };
  }, []);

  const choose = (next: File | null) => {
    setError("");
    if (next && !TYPES.includes(next.type)) return setError("Use a PDF, JPG or PNG file.");
    if (next && next.size > MAX_BYTES) return setError("The file must be 10 MB or smaller.");
    setFile(next);
  };

  const upload = async () => {
    if (!file) return setError("Choose your receipt first.");
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("paymentId", await getPaymentId());
      form.set("file", file);
      const res = await fetch("/api/payments/receipt", { method: "POST", body: form });
      const body = await res.json();
      if (!res.ok || !body?.success) throw new Error(body?.error || "The receipt could not be uploaded.");
      onUploaded();
    } catch (e) {
      setError(e instanceof Error ? e.message : "The receipt could not be uploaded.");
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-bold text-forest">1. Make the transfer</h3>
        {bank ? (
          <Facts
            rows={[
              { label: "Amount", value: <span className="text-[1.25rem] font-bold text-leaf">{amountLabel}</span> },
              { label: "Bank", value: bank.bankName },
              {
                label: "Account number",
                value: (
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono text-[1.125rem] tracking-wide">{bank.accountNumber}</span>
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard.writeText(bank.accountNumber).then(
                          () => {
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1800);
                          },
                          () => undefined,
                        )
                      }
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 text-[0.8125rem] font-bold text-leaf hover:bg-mist"
                    >
                      {copied ? <Check aria-hidden="true" className="size-3.5" /> : <Copy aria-hidden="true" className="size-3.5" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </span>
                ),
              },
              { label: "Account name", value: bank.accountName },
            ]}
          />
        ) : (
          <p className="rounded-[6px] bg-mist px-4 py-3 text-stone">
            {bankFailed ? "The account details could not be loaded. Refresh the page before you make a transfer." : "Loading the account details…"}
          </p>
        )}
      </div>

      <div>
        <h3 className="mb-3 font-bold text-forest">2. Upload the receipt</h3>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex min-h-20 w-full cursor-pointer items-center gap-4 rounded-[8px] border-2 border-dashed border-[#b4c1ba] px-5 py-4 text-left hover:border-pine hover:bg-mist"
        >
          <FileUp aria-hidden="true" className="size-6 shrink-0 text-pine" />
          <span className="min-w-0">
            <span className="block font-bold text-ink [overflow-wrap:anywhere]">{file ? file.name : "Choose a file"}</span>
            <span className="block text-[0.875rem] text-stone">PDF, JPG or PNG, up to 10 MB</span>
          </span>
        </button>
        <input ref={input} type="file" accept={TYPES.join(",")} className="hidden" aria-label="Payment receipt" onChange={(e) => choose(e.target.files?.[0] ?? null)} />
        {error && (
          <p role="alert" className="mt-3 rounded-[6px] bg-[#fde8e8] px-4 py-3 text-[0.9375rem] text-[#991b1b]">
            {error}
          </p>
        )}
        <button type="button" onClick={upload} disabled={busy || !file} className={`${pill.solid} mt-4 cursor-pointer max-sm:w-full`}>
          {busy ? "Uploading…" : "Send receipt"}
        </button>
      </div>
    </div>
  );
}
