import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";
import { Page, PageHead, Panel, Progress, WithAside } from "@/components/portal/ui";
import { Facts, PhotoCard, PillLink, Tag, type Tone } from "@/components/site/ui";
import { getApplicantDashboardSnapshot, type ApplicantDashboardSnapshot } from "@/features/applications";
import { getApplicationProgress, getStepCompletion, isStepOpen } from "@/features/applications/progress";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "My application" };

const STEPS = ["Choose a programme", "Your details", "Documents", "Payment receipt"];
const at = (n: number) => `/applicant/application/${n}`;

/** One plain statement of where things stand and what to do next. */
function status(app: ApplicantDashboardSnapshot, next: number): { tag: string; tone: Tone; title: string; text: string; cta?: { label: string; href: string } } {
  if (app.applicationState === "approved") return { tag: "Approved", tone: "green", title: "Your application is approved", text: `Congratulations. Write to the Centre at ${site.email} to ask about registration, and quote ${app.applicationPublicId}.` };
  if (app.applicationState === "rejected")
    return { tag: "Not approved", tone: "red", title: "Your application was not approved", text: app.rejectionHistory[0]?.reason || "Write to the Centre if you would like to know why.", cta: { label: "Start a new application", href: at(1) } };
  if (app.submitted) return { tag: "With admissions", tone: "blue", title: "Your application is with admissions", text: "Everything has been received. The decision will appear on this page." };
  if (app.paymentStatus === "pending_approval") return { tag: "Receipt being checked", tone: "blue", title: "Your receipt is being checked", text: "You will get an email when it is approved. Your application then goes to admissions by itself.", cta: { label: "Review my application", href: at(5) } };
  if (app.paymentStatus === "successful") return { tag: "Ready to send", tone: "amber", title: "Send your application", text: "Your payment is approved. Check your answers and send it to admissions.", cta: { label: "Review and send", href: at(5) } };
  if (app.paymentStatus === "failed") return { tag: "Receipt not accepted", tone: "red", title: "Upload your receipt again", text: app.paymentNote || "Your last receipt was not accepted.", cta: { label: "Go to payment", href: at(4) } };
  return { tag: "In progress", tone: "amber", title: "Finish your application", text: `Next: ${STEPS[next - 1].toLowerCase()}. Everything you have entered is saved.`, cta: { label: "Continue", href: at(next) } };
}

export default async function ApplicantDashboardPage() {
  let app;
  try {
    app = await getApplicantDashboardSnapshot();
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/applicant/dashboard");
    throw error;
  }

  if (!app.applicationId) {
    return (
      <Page>
        <PageHead title={app.name.includes("@") ? "Welcome" : `Welcome, ${app.firstName}`}>What would you like to do?</PageHead>
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <PhotoCard href="/postgraduate" image="/images/field/procession.webp" kicker="Postgraduate" title="Apply for a degree" text="Choose a master's or PhD programme and apply online." cta="See programmes" />
          <PhotoCard href="/training" image="/images/field/training-group.webp" kicker="Training" title="Join a training course" text="Short, practical courses taught at the Centre." cta="See courses" />
          <PhotoCard href="/elearning" image="/images/field/classroom.webp" kicker="E-learning" title="Study online" text="Learn at your own pace and earn a certificate." cta="See online courses" />
        </ul>
      </Page>
    );
  }

  const progress = getApplicationProgress({
    programmeSelected: app.programmeSelected,
    personalDetailsComplete: app.personalDetailsComplete,
    documentsComplete: app.uploadedDocuments >= app.requiredDocuments,
    paymentStatus: app.paymentStatus,
  });
  const next = Math.max(1, STEPS.findIndex((_, i) => !getStepCompletion(i + 1, progress)) + 1);
  const now = status(app, next);
  const editable = app.applicationState === "in_progress" && !app.submitted;
  const doneCount = STEPS.filter((_, i) => getStepCompletion(i + 1, progress)).length;
  const earlier = app.applicationState === "rejected" ? app.rejectionHistory.slice(1) : app.rejectionHistory;

  return (
    <Page>
      <PageHead title="My application" />
      <WithAside
        aside={
          <Panel title="Need help?">
            <p className="leading-relaxed text-stone">
              Read the{" "}
              <Link href="/help" className="font-bold text-leaf underline underline-offset-4">
                answers to common questions
              </Link>
              , or write to{" "}
              <a href={`mailto:${site.email}`} className="font-bold text-leaf underline underline-offset-4 [overflow-wrap:anywhere]">
                {site.email}
              </a>
              . Quote your application number.
            </p>
          </Panel>
        }
      >
        <section className="rounded-[8px] bg-forest p-6 text-white sm:p-8">
          <p className="font-semibold text-lime">{app.programmeSelected ? app.programmeLabel : "New application"}</p>
          <h2 className="mt-1 text-[1.5rem] font-bold leading-tight">{now.title}</h2>
          <p className="mt-2 max-w-2xl whitespace-pre-line leading-relaxed text-white/80">{now.text}</p>
          {now.cta && (
            <PillLink href={now.cta.href} variant="white" className="mt-6">
              {now.cta.label}
            </PillLink>
          )}
        </section>

        {editable && (
          <Panel title="Progress">
            <Progress value={Math.round((doneCount / STEPS.length) * 100)} label="Application progress" />
            <ol className="mt-4 divide-y divide-line border-t border-line">
              {STEPS.map((label, i) => {
                const done = getStepCompletion(i + 1, progress);
                const detail = i === 2 && !done ? `${app.uploadedDocuments} of ${app.requiredDocuments} uploaded` : "";
                const row = (
                  <>
                    {done ? <CheckCircle2 aria-label="Done" className="size-5 shrink-0 text-pine" /> : <Circle aria-label="To do" className="size-5 shrink-0 text-[#a9b8b0]" />}
                    <span className="flex-1 font-semibold">{label}</span>
                    {detail && <span className="text-[0.9375rem] text-stone">{detail}</span>}
                  </>
                );
                const look = "flex min-h-13 items-center gap-3 py-3";
                return (
                  <li key={label}>
                    {isStepOpen(i + 1, progress) ? (
                      <Link href={at(i + 1)} className={`${look} hover:text-leaf`}>
                        {row}
                      </Link>
                    ) : (
                      <span className={`${look} text-stone`}>{row}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </Panel>
        )}

        <Panel title="Application details" action={<Tag tone={now.tone}>{now.tag}</Tag>}>
          <Facts
            rows={[
              { label: "Application number", value: app.applicationPublicId },
              { label: "Programme", value: app.programmeLabel },
              { label: "Last updated", value: app.lastSavedLabel },
            ]}
          />
        </Panel>

        {earlier.length > 0 && (
          <Panel title="Earlier applications">
            <ul className="divide-y divide-line border-t border-line">
              {earlier.map((r) => (
                <li key={r.applicationPublicId + r.rejectedAt} className="py-4 last:pb-0">
                  <p className="font-bold">{r.programmeLabel}</p>
                  <p className="text-[0.9375rem] text-stone">
                    {r.applicationPublicId}, not approved. {r.reason}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </WithAside>
    </Page>
  );
}
