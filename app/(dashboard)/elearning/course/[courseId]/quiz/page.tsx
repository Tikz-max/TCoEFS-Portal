import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead } from "@/components/portal/ui";
import { QuizForm } from "@/components/elearning/QuizForm";
import { getQuizByIdForCourse } from "@/features/elearning";
import { openWorkspace } from "@/features/elearning/open-workspace";

export const metadata: Metadata = { title: "Quiz" };

export default async function QuizPage({ params, searchParams }: { params: Promise<{ courseId: string }>; searchParams: Promise<{ quiz?: string }> }) {
  const [{ courseId }, { quiz: quizId }] = await Promise.all([params, searchParams]);
  if (!quizId) redirect(`/elearning/course/${courseId}`);
  // Checks enrolment and payment before any question is shown.
  const workspace = await openWorkspace(courseId);

  let quiz;
  try {
    quiz = await getQuizByIdForCourse({ courseId, quizId });
  } catch (error) {
    if (error instanceof Error && error.message === "Quiz not found.") redirect(`/elearning/course/${courseId}`);
    throw error;
  }

  const index = workspace.modules.findIndex((m) => m.id === quiz.module_id);
  const next = workspace.modules[index + 1];
  const base = `/elearning/course/${courseId}/module`;
  const count = quiz.questions.length;

  return (
    <Page className="max-w-[52rem]">
      <p className="mb-1 text-[0.9375rem] font-semibold text-pine">{workspace.course.title}</p>
      <PageHead title={quiz.title}>
        {count} {count === 1 ? "question" : "questions"}. You need {quiz.passing_score}% to pass, and you can take the quiz again.
      </PageHead>
      {count === 0 ? (
        <EmptyPanel title="This quiz has no questions yet" action={{ label: "Back to the module", href: `${base}/${quiz.module_id}` }} />
      ) : (
        <QuizForm courseId={courseId} quizId={quizId} questions={quiz.questions} passingScore={quiz.passing_score} backHref={`${base}/${quiz.module_id}`} nextHref={next ? `${base}/${next.id}` : null} />
      )}
    </Page>
  );
}
