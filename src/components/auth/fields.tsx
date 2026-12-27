"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { pill } from "@/components/site/ui";

export const textLink = "font-bold text-leaf underline underline-offset-4 hover:text-pine";

export function AuthTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-7">
      <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.01em] text-forest sm:text-[2rem]">{title}</h1>
      {children && <p className="mt-2 leading-relaxed text-stone">{children}</p>}
    </div>
  );
}

export function Message({ tone, children }: { tone: "error" | "info" | "success"; children: ReactNode }) {
  const look = { error: "bg-[#fde8e8] text-[#991b1b]", info: "bg-mist text-stone", success: "bg-[#dcf2e4] text-[#14613a]" }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-[6px] px-4 py-3 text-[0.9375rem] leading-relaxed ${look}`}>
      {children}
    </div>
  );
}

export function PasswordField({ label = "Password", value, onChange, isNew = false }: { label?: string; value: string; onChange: (v: string) => void; isNew?: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label className="field-label" htmlFor="password">
        {label}
      </label>
      <div className="relative">
        <input
          id="password"
          name="password"
          type={shown ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={isNew ? "new-password" : "current-password"}
          minLength={isNew ? 8 : undefined}
          aria-describedby={isNew ? "password-hint" : undefined}
          required
          className="field min-h-12 pr-12!"
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "Hide password" : "Show password"}
          className="absolute bottom-0.5 right-0.5 grid size-11 cursor-pointer place-items-center rounded text-stone hover:text-leaf"
        >
          {shown ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
        </button>
      </div>
      {isNew && (
        <p id="password-hint" className="mt-1.5 text-[0.875rem] text-stone">
          At least 8 characters.
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ busy, busyLabel, children, disabled }: { busy: boolean; busyLabel: string; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="submit" disabled={busy || disabled} className={`${pill.solid} w-full cursor-pointer`}>
      {busy && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
      {busy ? busyLabel : children}
    </button>
  );
}
