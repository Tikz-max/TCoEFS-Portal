"use client";

import { useRef, useState } from "react";
import { pill } from "@/components/site/ui";
import { ActionNote, call, useAction } from "../kit";

export function MaterialUpload({ trainingId }: { trainingId: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [phase, setPhase] = useState("pre_training");
  const { busy, note, run } = useAction();
  return (
    <form
      ref={form}
      className="grid gap-5 md:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const file = data.get("file") as File;
        data.set("materialType", (file.name.split(".").pop() || "file").toUpperCase());
        data.set("sortOrder", "0");
        if (await run("upload", () => call(`/api/admin/training/${trainingId}/materials/upload`, "POST", data), "Material added.")) form.current?.reset();
      }}
    >
      <label className="block">
        <span className="field-label">Title</span>
        <input name="title" required className="field min-h-12" />
      </label>
      <label className="block">
        <span className="field-label">When it is for</span>
        <select name="phase" value={phase} onChange={(e) => setPhase(e.target.value)} className="field min-h-12">
          <option value="pre_training">Before the course</option>
          <option value="session">During the course</option>
          <option value="post_training">After the course</option>
        </select>
      </label>
      <label className="block">
        <span className="field-label">Short description (optional)</span>
        <input name="description" className="field min-h-12" />
      </label>
      {phase === "session" && (
        <label className="block">
          <span className="field-label">Session it belongs to (optional)</span>
          <input name="sessionLabel" className="field min-h-12" />
        </label>
      )}
      <label className="block md:col-span-2">
        <span className="field-label">File: PDF, JPG or PNG, up to 10 MB</span>
        <input name="file" type="file" required accept=".pdf,.jpg,.jpeg,.png" className="block w-full rounded-[6px] border border-line p-2 text-[0.9375rem] file:mr-4 file:min-h-10 file:cursor-pointer file:rounded-full file:border-0 file:bg-mist file:px-5 file:font-bold file:text-leaf" />
      </label>
      <div className="flex flex-wrap items-center gap-4 md:col-span-2">
        <button type="submit" disabled={!!busy} className={`${pill.solid} cursor-pointer`}>
          {busy ? "Uploading…" : "Add material"}
        </button>
        <ActionNote note={note} />
      </div>
    </form>
  );
}
