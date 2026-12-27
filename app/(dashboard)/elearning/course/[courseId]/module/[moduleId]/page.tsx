import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { CourseOutline } from "@/components/elearning/CourseOutline";
import { MarkComplete } from "@/components/elearning/MarkComplete";
import { Page, PageHead, Panel, WithAside } from "@/components/portal/ui";
import { PillLink, Tag, pill } from "@/components/site/ui";
import { openWorkspace } from "@/features/elearning/open-workspace";
import { videoEmbed } from "@/lib/video";

export const metadata: Metadata = { title: "Course" };

export default async function ModulePage({ params }: { params: Promise<{ courseId: string; moduleId: string }> }) {
  const { courseId, moduleId } = await params;
  const workspace = await openWorkspace(courseId, moduleId);
  const { course, selectedModule: current, modules } = workspace;
  const index = modules.findIndex((m) => m.id === current.id);
  const next = modules[index + 1];
  const nextHref = next ? `/elearning/course/${courseId}/module/${next.id}` : null;
  const openQuiz = current.quizzes.some((q) => !q.passed);
  const video = current.contentUrl ? videoEmbed(current.contentUrl) : null;

  return (
    <Page>
      <p className="mb-1 text-[0.9375rem] font-semibold text-pine">{course.title}</p>
      <PageHead title={`${index + 1}. ${current.title}`} />
      <WithAside aside={<CourseOutline workspace={workspace} courseId={courseId} />}>
        {course.certificateId && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] bg-forest p-6 text-white">
            <p className="text-[1.125rem] font-bold">You have completed this course.</p>
            <PillLink href="/elearning/certificates" variant="white">
              See my certificate
            </PillLink>
          </div>
        )}

        <Panel>
          {video ? (
            <iframe src={video} title={current.title} allow="fullscreen; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" className="mb-5 aspect-video w-full rounded-[6px] bg-ink" />
          ) : current.contentUrl ? (
            <div className="mb-5">
              <p className="mb-4 leading-relaxed text-stone">The material for this module opens in a new tab. Come back here when you have finished it.</p>
              <a href={current.contentUrl} target="_blank" rel="noopener noreferrer" className={pill.outline}>
                Open the material <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </div>
          ) : (
            <p className="mb-5 text-stone">{current.type === "quiz" ? "This module is a quiz. Take it below." : "The material for this module has not been published yet."}</p>
          )}
          <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
            {current.completed ? (
              <>
                <span className="flex items-center gap-2 font-bold text-pine">
                  <CheckCircle2 aria-hidden="true" className="size-5" /> Done
                </span>
                {nextHref && !openQuiz && <PillLink href={nextHref}>Next module</PillLink>}
              </>
            ) : (
              <MarkComplete courseId={courseId} moduleId={current.id} nextHref={openQuiz ? null : nextHref} />
            )}
          </div>
        </Panel>

        {current.quizzes.length > 0 && (
          <Panel title={current.quizzes.length === 1 ? "Quiz" : "Quizzes"}>
            <ul className="divide-y divide-line border-t border-line">
              {current.quizzes.map((q) => (
                <li key={q.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 last:pb-0">
                  <div>
                    <p className="font-bold">{q.title}</p>
                    <p className="text-[0.9375rem] text-stone">
                      {q.questionCount} {q.questionCount === 1 ? "question" : "questions"}, pass mark {q.passingScore}%
                    </p>
                  </div>
                  {q.passed ? (
                    <div className="flex items-center gap-4">
                      <Tag>Passed</Tag>
                      <Link href={`/elearning/course/${courseId}/quiz?quiz=${q.id}`} className="inline-flex min-h-11 items-center font-bold text-leaf underline underline-offset-4">
                        Take again
                      </Link>
                    </div>
                  ) : (
                    <PillLink href={`/elearning/course/${courseId}/quiz?quiz=${q.id}`}>Take the quiz</PillLink>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </WithAside>
    </Page>
  );
}
