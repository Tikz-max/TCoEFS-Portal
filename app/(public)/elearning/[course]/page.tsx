import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BookOpen, ClipboardCheck, FileText, PlayCircle } from "lucide-react";
import { CourseAccess } from "@/components/elearning/CourseAccess";
import { ApplyPanel, Block } from "@/components/site/ApplyPanel";
import { CheckList, PageHero } from "@/components/site/ui";
import { getPublicCourseDetailBySlug } from "@/features/elearning/experience";
import { coursePhoto } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ course: string }> };

const load = cache(async (slug: string) => {
  try {
    return await getPublicCourseDetailBySlug(slug);
  } catch (error) {
    if (error instanceof Error && error.message === "Course not found.") return null;
    throw error;
  }
});

const ICON: Record<string, typeof FileText> = { video: PlayCircle, quiz: ClipboardCheck, text: BookOpen };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await load((await params).course);
  return course ? { title: course.title, description: course.description.slice(0, 155) } : {};
}

export default async function CoursePage({ params }: Props) {
  const { course: slug } = await params;
  const [course, supabase] = await Promise.all([load(slug), createClient()]);
  if (!course) notFound();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const quizzes = course.totalQuizzes;

  return (
    <>
      <PageHero
        crumbs={[{ label: "E-learning", href: "/elearning" }, { label: course.title }]}
        title={course.title}
        image={coursePhoto(`${course.title} ${course.category}`)}
        meta={[course.category, course.level, course.durationLabel].filter(Boolean)}
      />
      <div className="shell grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div className="min-w-0 space-y-9">
          <Block title="About the course">
            <p className="whitespace-pre-line text-[1.0625rem] leading-relaxed text-stone">{course.description}</p>
          </Block>
          {course.modules.length > 0 && (
            <Block title={`Modules (${course.modules.length})`}>
              <ol className="divide-y divide-line border-y border-line">
                {course.modules.map((m: { id: string; title: string; type: string }, i: number) => {
                  const Icon = ICON[m.type] ?? FileText;
                  return (
                    <li key={m.id} className="flex items-center gap-4 py-3.5">
                      <span className="w-6 shrink-0 font-bold text-pine">{i + 1}</span>
                      <span className="flex-1 font-semibold">{m.title}</span>
                      <span className="flex items-center gap-1.5 text-[0.875rem] capitalize text-stone">
                        <Icon aria-hidden="true" className="size-4" />
                        {m.type}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </Block>
          )}
          <Block title="How it works">
            <CheckList
              items={[
                course.pricingType === "free"
                  ? "Enrol and the first module opens straight away."
                  : "Enrol, transfer the fee and upload your receipt. The modules open once the payment is approved.",
                "Work through the modules in your own time. Your progress is saved.",
                ...(quizzes > 0 ? [`Pass ${quizzes === 1 ? "the quiz" : `all ${quizzes} quizzes`} to complete the course.`] : []),
                ...(course.certificateEnabled ? ["Your certificate is issued when the course is complete, with a number anyone can verify."] : []),
              ]}
            />
          </Block>
        </div>
        <ApplyPanel
          title="Take this course"
          rows={[
            { label: "Fee", value: course.amountLabel },
            { label: "Level", value: course.level },
            { label: "Length", value: course.durationLabel },
            { label: "Modules", value: String(course.totalModules) },
            { label: "Certificate", value: course.certificateEnabled ? "Yes" : "No" },
            ...(course.progressPercent > 0 ? [{ label: "Your progress", value: `${course.progressPercent}%` }] : []),
          ]}
        >
          <CourseAccess
            courseId={course.id}
            slug={slug}
            state={course.state}
            signedIn={Boolean(user)}
            amountLabel={course.amountLabel}
            paymentId={course.paymentId}
            adminNotes={course.paymentAdminNotes}
            firstModuleId={course.firstModuleId}
          />
        </ApplyPanel>
      </div>
    </>
  );
}
