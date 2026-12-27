"use client";

import { useState } from "react";
import { ArrowUp } from "lucide-react";
import { ActionNote, call, RecordForm, small, useAction, type FieldSpec } from "../kit";
import { DeleteRecord } from "../DeleteRecord";
import { QuizEditor, type Quiz } from "./QuizEditor";

type Module = { id: string; title: string; content_type: string; content_url: string | null; order: number };

const TYPES: Array<[string, string]> = [
  ["video", "Video"],
  ["document", "Document"],
  ["text", "Reading"],
  ["quiz", "Quiz only"],
];
const FIELDS: FieldSpec[] = [
  { name: "title", label: "Module title", required: true },
  { name: "contentType", label: "Type", type: "select", options: TYPES },
  { name: "contentUrl", label: "Link to the material", type: "url", wide: true, hint: "YouTube and Vimeo links play on the page. Anything else opens in a new tab.", when: (v) => v.contentType !== "quiz" },
];
const body = (v: Record<string, string>) => ({ title: v.title, contentType: v.contentType, contentUrl: v.contentType === "quiz" || !v.contentUrl.trim() ? null : v.contentUrl.trim() });

/** Everything learners work through: modules in order, each with its quizzes. */
export function CourseContent({ courseId, modules, quizzes }: { courseId: string; modules: Module[]; quizzes: Quiz[] }) {
  const base = `/api/elearning/courses/${courseId}`;
  const [open, setOpen] = useState("");
  const { busy, note, run } = useAction();
  const toggle = (key: string) => setOpen((o) => (o === key ? "" : key));
  const next = modules.reduce((n, m) => Math.max(n, m.order + 1), 0);

  // Two modules may never share a position, so the first steps aside while the other moves.
  const moveUp = (i: number) =>
    run("move", async () => {
      const [above, here] = [modules[i - 1], modules[i]];
      const place = (id: string, order: number) => call(`${base}/modules/${id}`, "PATCH", { order });
      await place(here.id, next + 1);
      await place(above.id, here.order);
      await place(here.id, above.order);
    });

  return (
    <div className="space-y-5">
      {modules.length === 0 && <p className="text-stone">No modules yet. Learners cannot start until you add one.</p>}
      <ol className="space-y-4">
        {modules.map((m, i) => (
          <li key={m.id} className="rounded-[8px] border border-line p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <div className="min-w-0 flex-1 basis-60">
                <h3 className="font-bold text-forest">
                  {i + 1}. {m.title}
                </h3>
                <p className="text-[0.9375rem] text-stone [overflow-wrap:anywhere]">
                  {TYPES.find(([t]) => t === m.content_type)?.[1]}
                  {m.content_type !== "quiz" && !m.content_url && ", no link yet"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {i > 0 && (
                  <button type="button" disabled={!!busy} className={small.outline} aria-label={`Move ${m.title} up`} onClick={() => moveUp(i)}>
                    <ArrowUp aria-hidden="true" className="size-4" /> Move up
                  </button>
                )}
                <button type="button" className={small.outline} aria-expanded={open === m.id} onClick={() => toggle(m.id)}>
                  {open === m.id ? "Close" : "Edit"}
                </button>
                <DeleteRecord url={`${base}/modules/${m.id}`} name={m.title} />
              </div>
            </div>
            {open === m.id && (
              <div className="mt-5 border-t border-line pt-5">
                <RecordForm fields={FIELDS} initial={{ title: m.title, contentType: m.content_type, contentUrl: m.content_url ?? "" }} submitLabel="Save module" onSubmit={(v) => call(`${base}/modules/${m.id}`, "PATCH", body(v))} />
              </div>
            )}

            <ul className="mt-4 space-y-3">
              {quizzes
                .filter((q) => q.moduleId === m.id)
                .map((q) => (
                  <li key={q.id} className="rounded-[6px] bg-mist p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="min-w-0 flex-1 basis-48">
                        <span className="font-bold">Quiz: {q.title}</span>
                        <span className="block text-[0.9375rem] text-stone">
                          {q.questions.length} {q.questions.length === 1 ? "question" : "questions"}, pass mark {q.passingScore}%
                        </span>
                      </p>
                      <button type="button" className={small.outline} aria-expanded={open === q.id} onClick={() => toggle(q.id)}>
                        {open === q.id ? "Close" : "Edit"}
                      </button>
                      <DeleteRecord url={`${base}/quizzes/${q.id}`} name={q.title} />
                    </div>
                    {open === q.id && <QuizEditor courseId={courseId} moduleId={m.id} quiz={q} onSaved={() => setOpen("")} />}
                  </li>
                ))}
            </ul>
            <button type="button" className={`${small.outline} mt-4`} aria-expanded={open === `quiz-${m.id}`} onClick={() => toggle(`quiz-${m.id}`)}>
              {open === `quiz-${m.id}` ? "Cancel" : "Add a quiz"}
            </button>
            {open === `quiz-${m.id}` && <QuizEditor courseId={courseId} moduleId={m.id} onSaved={() => setOpen("")} />}
          </li>
        ))}
      </ol>
      <ActionNote note={note} />
      <div className="border-t border-line pt-5">
        <h3 className="mb-4 font-bold text-forest">Add a module</h3>
        <RecordForm key={modules.length} fields={FIELDS} initial={{ title: "", contentType: "video", contentUrl: "" }} submitLabel="Add module" onSubmit={(v) => call(`${base}/modules`, "POST", { ...body(v), order: next })} />
      </div>
    </div>
  );
}
