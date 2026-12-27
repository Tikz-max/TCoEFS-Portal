"use client";

import { useEffect, useRef, useState } from "react";
import { PillLink, pill } from "@/components/site/ui";

type Question = { id: string; question: string; options: string[] };
type Result = { score: number; total: number; passed: boolean };

export function QuizForm({ courseId, quizId, questions, passingScore, backHref, nextHref }: { courseId: string; quizId: string; questions: Question[]; passingScore: number; backHref: string; nextHref: string | null }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const left = questions.filter((q) => !answers[q.id]).length;

  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);

  if (result) {
    return (
      <section className={`rounded-[8px] p-6 sm:p-10 ${result.passed ? "bg-forest text-white" : "border border-line bg-white"}`}>
        <h2 ref={heading} tabIndex={-1} className="text-[1.75rem] font-bold outline-none">
          {result.passed ? "You passed" : "Not this time"}
        </h2>
        <p className={`mt-2 text-[1.0625rem] leading-relaxed ${result.passed ? "text-white/85" : "text-stone"}`}>
          You scored {result.score}%. The pass mark is {passingScore}%.
          {!result.passed && " Go over the module again, then take the quiz when you are ready."}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          {result.passed ? (
            <PillLink href={nextHref ?? backHref} variant="white">
              {nextHref ? "Next module" : "Back to the course"}
            </PillLink>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setResult(null);
                  window.scrollTo({ top: 0 });
                }}
                className={`${pill.solid} cursor-pointer`}
              >
                Try again
              </button>
              <PillLink href={backHref} variant="outline">
                Back to the module
              </PillLink>
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          const res = await fetch(`/api/elearning/courses/${courseId}/quiz/submit`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quizId, answers: Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer })) }),
          });
          const body = await res.json();
          if (!res.ok || !body?.success) throw new Error(body?.error || "Your answers could not be sent.");
          setResult(body.data as Result);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Your answers could not be sent. They are still here, so try again.");
        } finally {
          setBusy(false);
        }
      }}
      className="space-y-5"
    >
      {questions.map((q, i) => (
        <fieldset key={q.id} className="rounded-[8px] border border-line bg-white p-5 sm:p-6">
          <legend className="float-left mb-4 w-full text-[1.0625rem] font-bold leading-snug text-ink">
            {i + 1}. {q.question}
          </legend>
          <div className="clear-both space-y-2">
            {q.options.map((option) => {
              const on = answers[q.id] === option;
              return (
                <label key={option} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[6px] border px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-pine ${on ? "border-pine bg-mist font-semibold" : "border-line hover:bg-mist/60"}`}>
                  <input type="radio" name={q.id} required checked={on} onChange={() => setAnswers((a) => ({ ...a, [q.id]: option }))} className="size-4 shrink-0 accent-[#0a6b3e]" />
                  {option}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      {error && (
        <p role="alert" className="rounded-[6px] bg-[#fde8e8] px-4 py-3 text-[0.9375rem] text-[#991b1b]">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" disabled={busy || left > 0} className={`${pill.solid} cursor-pointer max-sm:w-full`}>
          {busy ? "Sending…" : "Send my answers"}
        </button>
        <p aria-live="polite" className="text-stone">
          {left > 0 ? `${left} ${left === 1 ? "question" : "questions"} left to answer` : "All questions answered"}
        </p>
      </div>
    </form>
  );
}
