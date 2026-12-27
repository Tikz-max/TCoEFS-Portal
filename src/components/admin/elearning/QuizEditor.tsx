"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { ActionNote, call, small, useAction } from "../kit";

export type Question = { id: string; question: string; options: string[]; correctAnswer: string };
export type Quiz = { id: string; moduleId: string; title: string; passingScore: number; questions: Question[] };

// The right answer is held by position while editing, so rewording an option keeps it right.
type Draft = { id: string; question: string; options: string[]; correct: number };
const blank = (): Draft => ({ id: crypto.randomUUID(), question: "", options: ["", ""], correct: 0 });
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function QuizEditor({ courseId, moduleId, quiz, onSaved }: { courseId: string; moduleId: string; quiz?: Quiz; onSaved: () => void }) {
  const [title, setTitle] = useState(quiz?.title ?? "");
  const [pass, setPass] = useState(String(quiz?.passingScore ?? 70));
  const [questions, setQuestions] = useState<Draft[]>(() => (quiz?.questions.length ? quiz.questions.map((q) => ({ id: q.id, question: q.question, options: q.options, correct: Math.max(0, q.options.findIndex((o) => same(o, q.correctAnswer))) })) : [blank()]));
  const { busy, note, run } = useAction();
  const change = (i: number, next: Partial<Draft>) => setQuestions((all) => all.map((q, x) => (x === i ? { ...q, ...next } : q)));

  const save = () =>
    run("save", async () => {
      questions.forEach((q, i) => {
        if (q.options.some((o, a) => q.options.some((p, b) => a < b && same(o, p)))) throw new Error(`Question ${i + 1} has the same answer twice.`);
      });
      const payload = {
        title: title.trim(),
        passingScore: Number(pass),
        questions: questions.map((q) => ({ id: q.id, question: q.question.trim(), options: q.options.map((o) => o.trim()), correctAnswer: q.options[q.correct].trim() })),
      };
      if (quiz) await call(`/api/elearning/courses/${courseId}/quizzes/${quiz.id}`, "PATCH", payload);
      else await call(`/api/elearning/courses/${courseId}/quizzes`, "POST", { ...payload, moduleId });
      onSaved();
    });

  return (
    <form
      className="mt-5 space-y-5 border-t border-line pt-5"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="grid gap-5 md:grid-cols-[1fr_10rem]">
        <label className="block">
          <span className="field-label">Quiz title</span>
          <input required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} className="field min-h-12" />
        </label>
        <label className="block">
          <span className="field-label">Pass mark (%)</span>
          <input required type="number" min={0} max={100} value={pass} onChange={(e) => setPass(e.target.value)} className="field min-h-12" />
        </label>
      </div>
      {questions.map((q, i) => (
        <fieldset key={q.id} className="rounded-[8px] border border-line bg-white p-4 sm:p-5">
          <legend className="px-1 font-bold text-forest">Question {i + 1}</legend>
          <textarea required rows={2} aria-label={`Question ${i + 1}`} value={q.question} onChange={(e) => change(i, { question: e.target.value })} className="field resize-y" />
          <p className="mb-2 mt-4 text-[0.875rem] text-stone">Select the right answer.</p>
          <ul className="space-y-2">
            {q.options.map((o, n) => (
              <li key={n} className="flex items-center gap-2.5">
                <input type="radio" name={`correct-${q.id}`} checked={q.correct === n} onChange={() => change(i, { correct: n })} aria-label={`Answer ${n + 1} is right`} className="size-5 shrink-0 accent-[#0a6b3e]" />
                <input required aria-label={`Answer ${n + 1}`} value={o} onChange={(e) => change(i, { options: q.options.map((x, y) => (y === n ? e.target.value : x)) })} className="field min-h-11" />
                {q.options.length > 2 && (
                  <button type="button" aria-label={`Remove answer ${n + 1}`} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-[#991b1b] hover:bg-[#fde8e8]" onClick={() => change(i, { options: q.options.filter((_, y) => y !== n), correct: q.correct === n ? 0 : q.correct - (n < q.correct ? 1 : 0) })}>
                    <X aria-hidden="true" className="size-5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {q.options.length < 10 && (
              <button type="button" className={small.outline} onClick={() => change(i, { options: [...q.options, ""] })}>
                Add an answer
              </button>
            )}
            {questions.length > 1 && (
              <button type="button" className={small.danger} onClick={() => setQuestions((all) => all.filter((_, x) => x !== i))}>
                Remove question
              </button>
            )}
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={small.outline} onClick={() => setQuestions((all) => [...all, blank()])}>
          Add a question
        </button>
        <button type="submit" disabled={!!busy} className={small.solid}>
          {busy ? "Saving…" : "Save quiz"}
        </button>
        <ActionNote note={note} />
      </div>
    </form>
  );
}
