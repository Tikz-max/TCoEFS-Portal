import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead, Panel, WithAside } from "@/components/portal/ui";
import { Facts } from "@/components/site/ui";
import { TrainingSwitcher } from "@/components/training/workspace-ui";
import { getTrainingWorkspaceSnapshot } from "@/features/training/workspace";

export const metadata: Metadata = { title: "Training schedule" };

export default async function TrainingSchedulePage({ searchParams }: { searchParams: Promise<{ registration?: string }> }) {
  const { registration } = await searchParams;
  let workspace;
  try {
    workspace = await getTrainingWorkspaceSnapshot({ registrationId: registration || null });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/training/schedule");
    throw error;
  }
  const { current, registrations, schedule } = workspace;

  return (
    <Page>
      <PageHead title="Schedule">{current?.title}</PageHead>
      {!current ? (
        <EmptyPanel title="No course to show" action={{ label: "See training courses", href: "/training" }}>
          Your sessions appear here once you have registered for a course.
        </EmptyPanel>
      ) : (
        <WithAside
          aside={
            <>
              <Panel title="At a glance">
                <Facts
                  rows={[
                    { label: "Dates", value: current.scheduleSummary || "To be announced" },
                    { label: "Venue", value: current.venue || "To be announced" },
                  ]}
                />
              </Panel>
              <TrainingSwitcher registrations={registrations} currentId={current.applicationId} basePath="/training/schedule" />
            </>
          }
        >
          {schedule.length === 0 ? (
            <EmptyPanel title="The sessions have not been published yet">They will appear here as soon as the coordinator adds them.</EmptyPanel>
          ) : (
            schedule.map((day) => (
              <Panel key={day.id}>
                <p className="text-[0.9375rem] text-stone">
                  Day {day.dayNumber}, {day.date}
                  {day.location ? `, ${day.location}` : ""}
                </p>
                <h2 className="mt-1 text-[1.1875rem] font-bold text-forest">{day.topic}</h2>
                {day.sessions.length > 0 && (
                  <ul className="mt-4 divide-y divide-line border-t border-line">
                    {day.sessions.map((s) => (
                      <li key={s.id} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[8.5rem_1fr]">
                        <span className="font-semibold tabular-nums text-pine">
                          {s.startTime} to {s.endTime}
                        </span>
                        <span>
                          <span className="font-semibold">{s.title}</span>
                          {s.facilitator && <span className="block text-[0.9375rem] text-stone">{s.facilitator}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            ))
          )}
        </WithAside>
      )}
    </Page>
  );
}
