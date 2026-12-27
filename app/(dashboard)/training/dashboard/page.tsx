import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead, Panel } from "@/components/portal/ui";
import { Facts, PillLink } from "@/components/site/ui";
import { StateTag, naira } from "@/components/training/workspace-ui";
import { buildTrainingStepHref, buildTrainingWorkspaceHref } from "@/features/training/routes";
import { getTrainingDashboardPortalData, type ParticipantRegistrationSummary } from "@/features/training/workspace";

export const metadata: Metadata = { title: "My training" };

/** What this person should do next about one registration. */
function nextStep(r: ParticipantRegistrationSummary): { title: string; text: string; cta?: { label: string; href: string } } {
  const step = (n: number, label: string) => ({ label, href: buildTrainingStepHref(n, r.applicationId) });
  const page = (path: string, label: string) => ({ label, href: buildTrainingWorkspaceHref(path, r.applicationId) });
  switch (r.portalState) {
    case "registration_incomplete":
      return { title: "Finish your registration", text: "Your details are saved. Complete the remaining steps to hold your place.", cta: step(1, "Continue registration") };
    case "awaiting_payment":
      return { title: "Pay the course fee", text: "Make the bank transfer, then upload your receipt.", cta: step(4, "Go to payment") };
    case "payment_under_review":
      if (r.paymentStatus === "successful") return { title: "Your registration is being reviewed", text: "Staff are confirming your place. The answer will appear on this page." };
      return { title: "Your payment is being checked", text: "You will get an email when it is approved. There is nothing more to do now." };
    case "payment_rejected":
      return { title: "Upload your receipt again", text: r.adminNotes || "The last receipt was not accepted.", cta: step(4, "Go to payment") };
    case "registration_rejected":
      return { title: "Your registration was not approved", text: r.adminNotes || "Write to the Centre if you would like to know why." };
    case "completed_with_certificate":
      return { title: "Your certificate is ready", text: "You completed this course and your certificate has been issued.", cta: page("/training/certificate", "See certificate") };
    case "completed":
      return { title: "Course completed", text: "Your materials stay available here.", cta: page("/training/materials", "Open materials") };
    case "in_progress":
      return { title: "Your course is under way", text: "Check the schedule for the next session.", cta: page("/training/schedule", "Open schedule") };
    default:
      return { title: "Your place is confirmed", text: "See when sessions run, and download materials as they are published.", cta: page("/training/schedule", "Open schedule") };
  }
}

export default async function TrainingDashboardPage({ searchParams }: { searchParams: Promise<{ registration?: string }> }) {
  const { registration } = await searchParams;
  let data;
  try {
    data = await getTrainingDashboardPortalData({ registrationId: registration || null });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/training/dashboard");
    throw error;
  }

  const { current, registrations } = data.workspace;
  const next = current && nextStep(current);

  return (
    <Page>
      <PageHead title="My training" actions={<PillLink href="/training" variant="outline">Find a course</PillLink>} />
      {!current || !next ? (
        <EmptyPanel title="You have not registered for a course yet" action={{ label: "See training courses", href: "/training" }}>
          Choose a course to see its dates, venue and fee, then register online.
        </EmptyPanel>
      ) : (
        <div className="space-y-6">
          <section className="rounded-[8px] bg-forest p-6 text-white sm:p-8">
            <p className="font-semibold text-lime">{current.title}</p>
            <h2 className="mt-1 text-[1.5rem] font-bold leading-tight">{next.title}</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-white/80">{next.text}</p>
            {next.cta && (
              <PillLink href={next.cta.href} variant="white" className="mt-6">
                {next.cta.label}
              </PillLink>
            )}
          </section>
          <Panel title="Course details" action={<StateTag state={current.portalState} />}>
            <Facts
              rows={[
                { label: "Dates", value: current.scheduleSummary || "To be announced" },
                { label: "Venue", value: current.venue || "To be announced" },
                { label: "Fee", value: naira(current.fee) },
              ]}
            />
          </Panel>
          {registrations.length > 1 && (
            <Panel title="All your courses">
              <ul className="divide-y divide-line border-y border-line">
                {registrations.map((r) => (
                  <li key={r.applicationId} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                    <div className="min-w-0">
                      <Link href={`/training/dashboard?registration=${encodeURIComponent(r.applicationId)}`} className="font-bold text-forest hover:text-pine hover:underline">
                        {r.title}
                      </Link>
                      <p className="text-[0.9375rem] text-stone">{r.scheduleSummary || "Dates to be announced"}</p>
                    </div>
                    <StateTag state={r.portalState} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      )}
    </Page>
  );
}
