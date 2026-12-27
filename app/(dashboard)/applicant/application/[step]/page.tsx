import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DetailsStep, ProgrammeStep, SendApplication } from "@/components/apply/ApplicationSteps";
import { DocumentList } from "@/components/apply/DocumentList";
import { PayStep } from "@/components/apply/PayStep";
import { StepNav } from "@/components/apply/StepNav";
import { Summary } from "@/components/apply/Summary";
import { Note, Page, PageHead, Panel } from "@/components/portal/ui";
import { PillLink } from "@/components/site/ui";
import { getApplicantDashboardSnapshot, getProgrammeOptions, REQUIRED_DOCUMENTS } from "@/features/applications";
import { getApplicationProgress, getStepCompletion, isStepOpen } from "@/features/applications/progress";
import { DEFAULT_APPLICATION_FEE } from "@/features/payments";

export const metadata: Metadata = { title: "Apply" };

const STEPS = ["Programme", "Your details", "Documents", "Payment", "Review"];
const at = (n: number) => `/applicant/application/${n}`;
const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export default async function ApplicationStepPage({ params, searchParams }: { params: Promise<{ step: string }>; searchParams: Promise<{ programme?: string }> }) {
  const [{ step: raw }, { programme: wanted }] = await Promise.all([params, searchParams]);
  const step = Number(raw);
  if (!Number.isInteger(step) || step < 1 || step > STEPS.length) redirect(at(1));

  let app, programmes;
  try {
    [app, programmes] = await Promise.all([getApplicantDashboardSnapshot(), getProgrammeOptions()]);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      const here = wanted ? `${at(step)}?programme=${encodeURIComponent(wanted)}` : at(step);
      redirect(`/login?redirect=${encodeURIComponent(here)}`);
    }
    throw error;
  }

  if (app.submitted || app.applicationState === "approved") redirect("/applicant/dashboard");
  // After a rejection the form starts again from the first step.
  const fresh = app.applicationState === "rejected";
  const progress = getApplicationProgress({
    programmeSelected: !fresh && app.programmeSelected,
    personalDetailsComplete: app.personalDetailsComplete,
    documentsComplete: app.uploadedDocuments >= app.requiredDocuments,
    paymentStatus: app.paymentStatus,
  });
  if (!isStepOpen(step, progress)) redirect(at(progress.maxAllowedStep));

  const programme = programmes.find((p) => p.slug === app.programmeSlug);
  const documents = REQUIRED_DOCUMENTS.map((d) => ({ type: d.type, label: d.label, uploaded: !app.missingDocuments.includes(d.label) }));
  const fee = programme?.fees || DEFAULT_APPLICATION_FEE;
  const receiptSent = app.paymentStatus === "pending_approval";
  const paid = app.paymentStatus === "successful";
  const paymentLocked = receiptSent || paid;

  return (
    <Page className="max-w-[60rem]">
      <PageHead title={STEPS[step - 1]}>{step > 1 ? `Application for ${app.programmeLabel}` : "Your answers are saved at each step, so you can stop and come back."}</PageHead>
      <StepNav current={step} steps={STEPS.map((label, i) => ({ label, href: at(i + 1), done: getStepCompletion(i + 1, progress), open: isStepOpen(i + 1, progress) }))} />

      <Panel>
        {step === 1 && (
          <ProgrammeStep
            initial={programmes.some((p) => p.slug === wanted) ? wanted! : fresh || !app.programmeSelected ? "" : app.programmeSlug}
            choices={programmes.map((p) => ({ value: p.slug, label: p.label, detail: [p.duration, p.status === "Closing Soon" ? "Closing soon" : null].filter(Boolean).join(", ") }))}
          />
        )}

        {step === 2 && <DetailsStep initial={{ firstName: app.firstName, lastName: app.lastName, phone: app.phone, personalStatement: app.personalStatement }} />}

        {step === 3 && (
          <>
            <p className="mb-5 leading-relaxed text-stone">Upload a clear scan or photo of each one. PDF, JPG or PNG, up to 10 MB each.</p>
            <DocumentList items={documents} />
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <PillLink href={at(2)} variant="outline">
                Back
              </PillLink>
              {progress.documentsDone ? (
                <PillLink href={at(4)}>Continue to payment</PillLink>
              ) : (
                <p className="self-center text-stone">
                  {app.missingDocuments.length} {app.missingDocuments.length === 1 ? "document" : "documents"} left to upload
                </p>
              )}
            </div>
          </>
        )}

        {step === 4 &&
          (paymentLocked ? (
            <div>
              <p className="text-[1.125rem] font-bold text-forest">{paid ? "Your payment is approved" : "Your receipt is being checked"}</p>
              <p className="mt-1.5 leading-relaxed text-stone">{paid ? "There is nothing more to pay." : "You will get an email when it has been checked."}</p>
              <PillLink href={at(5)} className="mt-6">
                Continue to review
              </PillLink>
            </div>
          ) : (
            <>
              {app.paymentStatus === "failed" && (
                <Note tone="problem" title="Your last receipt was not accepted">{app.paymentNote || "Check the amount and the account, then upload a clear receipt."}</Note>
              )}
              <PayStep entityType="application" entityId={app.applicationId!} amount={fee} nextHref={at(5)} />
            </>
          ))}

        {step === 5 && (
          <>
            {receiptSent && (
              <Note title="Everything is in">Your receipt is being checked. Once it is approved, your application goes to admissions by itself. You can still change the details below until then.</Note>
            )}
            <Summary
              rows={[
                { label: "Application number", value: app.applicationPublicId },
                { label: "Programme", value: app.programmeLabel, editHref: at(1) },
                { label: "Name", value: `${app.firstName} ${app.lastName}`, editHref: at(2) },
                { label: "Phone", value: app.phone },
                { label: "Personal statement", value: app.personalStatement },
                { label: "Documents", value: `All ${app.requiredDocuments} uploaded`, editHref: at(3) },
                { label: "Payment", value: `${naira(app.paymentAmount ?? fee)}, ${paid ? "approved" : "receipt being checked"}` },
              ]}
            />
            {paid ? (
              <SendApplication />
            ) : (
              <PillLink href="/applicant/dashboard" className="mt-7">
                Go to my application
              </PillLink>
            )}
          </>
        )}
      </Panel>
    </Page>
  );
}
