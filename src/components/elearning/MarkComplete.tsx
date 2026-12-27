"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { pill } from "@/components/site/ui";

export function MarkComplete({ courseId, moduleId, nextHref }: { courseId: string; moduleId: string; nextHref: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/elearning/courses/${courseId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleId, completed: true }),
      });
      const body = await res.json();
      if (!res.ok || !body?.success) throw new Error(body?.error || "Your progress could not be saved.");
      if (nextHref) router.push(nextHref);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Your progress could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <button type="button" onClick={save} disabled={busy} className={`${pill.solid} cursor-pointer max-sm:w-full`}>
        {busy ? "Saving…" : nextHref ? "Mark as done and go on" : "Mark as done"}
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-[6px] bg-[#fde8e8] px-4 py-3 text-[0.9375rem] text-[#991b1b]">
          {error}
        </p>
      )}
    </div>
  );
}
