"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { pill } from "@/components/site/ui";
import type { TrainingScheduleDay } from "@/features/training/workspace";
import { ActionNote, call, small, useAction } from "../kit";

type Session = TrainingScheduleDay["sessions"][number];
const newSession = (): Session => ({ id: crypto.randomUUID(), startTime: "", endTime: "", title: "", facilitator: "" });

export function ScheduleEditor({ trainingId, initial }: { trainingId: string; initial: TrainingScheduleDay[] }) {
  const [days, setDays] = useState(initial);
  const { busy, note, run } = useAction();
  const day = (i: number, change: Partial<TrainingScheduleDay>) => setDays((all) => all.map((d, x) => (x === i ? { ...d, ...change } : d)));
  const session = (i: number, n: number, change: Partial<Session>) => day(i, { sessions: days[i].sessions.map((s, x) => (x === n ? { ...s, ...change } : s)) });

  const box = (label: string, value: string, onChange: (v: string) => void, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="field-label">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="field min-h-11" {...extra} />
    </label>
  );

  return (
    <div>
      {days.length === 0 && <p className="mb-5 text-stone">No days yet. Participants see “To be announced” until you add one.</p>}
      <ol className="space-y-5">
        {days.map((d, i) => (
          <li key={d.id} className="rounded-[8px] border border-line p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-bold text-forest">Day {i + 1}</h3>
              <button type="button" className={small.danger} onClick={() => setDays((all) => all.filter((_, x) => x !== i))}>
                Remove day
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {box("Date", d.date, (v) => day(i, { date: v }), { placeholder: "18 May 2026" })}
              {box("Place", d.location ?? "", (v) => day(i, { location: v }))}
              {box("Module", d.moduleLabel, (v) => day(i, { moduleLabel: v }))}
              {box("Topic", d.topic, (v) => day(i, { topic: v }))}
            </div>
            <ul className="mt-5 space-y-4">
              {d.sessions.map((s, n) => (
                <li key={s.id} className="grid grid-cols-2 items-end gap-3 border-t border-line pt-4 lg:grid-cols-[7.5rem_7.5rem_1fr_1fr_auto]">
                  {box("Starts", s.startTime, (v) => session(i, n, { startTime: v }), { placeholder: "09:00" })}
                  {box("Ends", s.endTime, (v) => session(i, n, { endTime: v }), { placeholder: "11:00" })}
                  <div className="col-span-2 lg:col-span-1">{box("Session", s.title, (v) => session(i, n, { title: v }))}</div>
                  <div className="col-span-2 lg:col-span-1">{box("Led by", s.facilitator ?? "", (v) => session(i, n, { facilitator: v }))}</div>
                  <button type="button" aria-label={`Remove session ${n + 1} from day ${i + 1}`} className="grid size-11 cursor-pointer place-items-center rounded-full text-[#991b1b] hover:bg-[#fde8e8]" onClick={() => day(i, { sessions: d.sessions.filter((_, x) => x !== n) })}>
                    <X aria-hidden="true" className="size-5" />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className={`${small.outline} mt-4`} onClick={() => day(i, { sessions: [...d.sessions, newSession()] })}>
              <Plus aria-hidden="true" className="size-4" /> Add session
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" className={`${pill.outline} cursor-pointer`} onClick={() => setDays((all) => [...all, { id: crypto.randomUUID(), dayNumber: all.length + 1, date: "", moduleLabel: "", topic: "", location: "", sessions: [newSession()] }])}>
          Add a day
        </button>
        <button type="button" disabled={!!busy} className={`${pill.solid} cursor-pointer`} onClick={() => run("save", () => call(`/api/admin/training/${trainingId}/schedule`, "POST", { schedule: days.map((d, i) => ({ ...d, dayNumber: i + 1 })) }), "Schedule saved.")}>
          {busy ? "Saving…" : "Save schedule"}
        </button>
        <ActionNote note={note} />
      </div>
    </div>
  );
}
