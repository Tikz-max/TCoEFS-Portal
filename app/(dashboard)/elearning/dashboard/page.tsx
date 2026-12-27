import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead, Panel, Progress } from "@/components/portal/ui";
import { PhotoCard, PillLink, Tag } from "@/components/site/ui";
import { getLearnerDashboardSnapshot } from "@/features/elearning/experience";
import { coursePhoto } from "@/lib/photos";

export const metadata: Metadata = { title: "My courses" };

export default async function ElearningDashboardPage() {
  let data;
  try {
    data = await getLearnerDashboardSnapshot();
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/elearning/dashboard");
    if (error instanceof Error && error.message === "FORBIDDEN") redirect("/login");
    throw error;
  }

  const active = data.activeCourses;
  const waiting = data.pendingCourses.filter((c) => c.enrollmentId);
  const done = data.completedCourses;
  const more = data.allCourses.filter((c) => !c.enrollmentId).slice(0, 3);

  return (
    <Page>
      <PageHead title="My courses" actions={<PillLink href="/elearning" variant="outline">Find a course</PillLink>} />
      <div className="space-y-6">
        {active.length + waiting.length + done.length === 0 && (
          <EmptyPanel title="You have not started a course yet" action={{ label: "See online courses", href: "/elearning" }}>
            Choose a course and it appears here, with your progress saved as you go.
          </EmptyPanel>
        )}

        {active.length > 0 && (
          <Panel title="Continue learning">
            <ul className="divide-y divide-line border-t border-line">
              {active.map((c) => (
                <li key={c.id} className="grid items-center gap-x-8 gap-y-4 py-5 last:pb-0 md:grid-cols-[1fr_auto]">
                  <div className="min-w-0">
                    <p className="text-[1.0625rem] font-bold text-forest">{c.title}</p>
                    <div className="mt-3 max-w-xl">
                      <Progress value={c.progressPercent} label={`Progress in ${c.title}`} />
                      <p className="mt-1.5 text-[0.875rem] text-stone">
                        {c.completedModules} of {c.totalModules} modules done{c.totalQuizzes > 0 ? `, ${c.passedQuizzes} of ${c.totalQuizzes} quizzes passed` : ""}
                      </p>
                    </div>
                  </div>
                  {c.firstModuleId ? <PillLink href={`/elearning/course/${c.id}`}>{c.progressPercent > 0 ? "Continue" : "Start"}</PillLink> : <Tag tone="grey">Modules coming soon</Tag>}
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {waiting.length > 0 && (
          <Panel title="Waiting for payment">
            <ul className="divide-y divide-line border-t border-line">
              {waiting.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5 last:pb-0">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="font-bold text-forest">{c.title}</p>
                    <p className="mt-0.5 text-[0.9375rem] text-stone">
                      {c.state === "payment_pending"
                        ? "Your receipt is being checked."
                        : c.state === "payment_rejected"
                          ? c.paymentAdminNotes || "Your receipt was not accepted. Upload it again."
                          : `Pay ${c.amountLabel} and upload your receipt to open the course.`}
                    </p>
                  </div>
                  {c.state === "payment_pending" ? <Tag tone="blue">Being checked</Tag> : <PillLink href={`/elearning/${c.slug}`}>{c.state === "payment_rejected" ? "Fix payment" : "Pay now"}</PillLink>}
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {done.length > 0 && (
          <Panel title="Completed">
            <ul className="divide-y divide-line border-t border-line">
              {done.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 last:pb-0">
                  <Link href={`/elearning/course/${c.id}`} className="font-bold text-forest hover:text-pine hover:underline">
                    {c.title}
                  </Link>
                  <Link href="/elearning/certificates" className="inline-flex min-h-11 items-center font-bold text-leaf underline underline-offset-4">
                    Certificate
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {more.length > 0 && (
          <section aria-labelledby="more" className="pt-4">
            <h2 id="more" className="mb-4 text-[1.25rem] font-bold text-forest">
              More courses
            </h2>
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {more.map((c) => (
                <PhotoCard
                  key={c.id}
                  href={`/elearning/${c.slug}`}
                  image={coursePhoto(`${c.title} ${c.category}`)}
                  kicker={c.category}
                  title={c.title}
                  facts={[
                    { label: "Length", value: c.durationLabel },
                    { label: "Fee", value: c.amountLabel },
                  ]}
                  cta="View course"
                />
              ))}
            </ul>
          </section>
        )}
      </div>
    </Page>
  );
}
