import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PayStep } from "@/components/apply/PayStep";
import { StepNav } from "@/components/apply/StepNav";
import { Summary } from "@/components/apply/Summary";
import { CourseStep, ItemsStep, ProfileStep } from "@/components/apply/TrainingSteps";
import { Note, Page, PageHead, Panel } from "@/components/portal/ui";
import { PillLink } from "@/components/site/ui";
import { naira } from "@/components/training/workspace-ui";
import { getTrainingRegistrationPayload, TRAINING_REQUIRED_DOCUMENTS } from "@/features/training";
import { getTrainingProgress, getTrainingStepCompletion, isTrainingStepOpen } from "@/features/training/progress";
import { buildTrainingStepHref, buildTrainingWorkspaceHref } from "@/features/training/routes";

export const metadata: Metadata = { title: "Register for training" };

const STEPS = ["Course", "Your details", "Documents", "Payment", "Review"];

export default async function TrainingRegisterPage({ params, searchParams }: { params: Promise<{ step: string }>; searchParams: Promise<{ programme?: string; registration?: string }> }) {
  const [{ step: raw }, { programme: wanted, registration }] = await Promise.all([params, searchParams]);
  const step = Number(raw);
  if (!Number.isInteger(step) || step < 1 || step > STEPS.length) redirect(buildTrainingStepHref(1));

  let data;
  try {
    data = await getTrainingRegistrationPayload({ applicationId: registration || null });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      const here = wanted ? `${buildTrainingStepHref(1)}?programme=${encodeURIComponent(wanted)}` : buildTrainingStepHref(step, registration);
      redirect(`/login?redirect=${encodeURIComponent(here)}`);
    }
    throw error;
  }
  const { snapshot: reg, programmes } = data;
  const id = reg.applicationId;
  const at = (n: number) => buildTrainingStepHref(n, id);
  const dashboard = buildTrainingWorkspaceHref("/training/dashboard", id);

  const progress = getTrainingProgress({
    applicationExists: Boolean(id),
    programmeSelected: reg.programmeSelected,
    profileComplete: reg.personalDetailsComplete,
    documentsComplete: reg.documentsComplete,
    paymentStatus: reg.paymentStatus,
  });
  if (!isTrainingStepOpen(step, progress)) redirect(at(progress.maxAllowedStep));
  // Decided registrations are read on the dashboard. Step 1 stays open for another course.
  if (step > 1 && (reg.registrationStatus === "approved" || reg.registrationStatus === "rejected")) redirect(dashboard);

  const free = !((reg.programmeFee ?? 0) > 0) && reg.feeTiers.length === 0;
  const paid = reg.paymentStatus === "successful";
  const receiptSent = reg.paymentStatus === "pending_approval";

  return (
    <Page className="max-w-[60rem]">
      <PageHead title={STEPS[step - 1]}>{step > 1 ? `Registration for ${reg.programmeLabel}` : "Your answers are saved at each step, so you can stop and come back."}</PageHead>
      <StepNav current={step} steps={STEPS.map((label, i) => ({ label, href: at(i + 1), done: getTrainingStepCompletion(i + 1, progress), open: isTrainingStepOpen(i + 1, progress) }))} />

      <Panel>
        {step === 1 && (
          <CourseStep
            initial={programmes.some((p) => p.slug === wanted) ? wanted! : registration ? reg.programmeSlug : ""}
            choices={programmes.map((p) => ({ value: p.slug, label: p.title, aside: naira(p.fees), detail: p.venue || undefined }))}
          />
        )}
        {step === 2 && <ProfileStep registrationId={id!} initial={{ firstName: reg.firstName, lastName: reg.lastName, phone: reg.phone }} />}
        {step === 3 && <ItemsStep registrationId={id!} confirmed={reg.documentsComplete} items={TRAINING_REQUIRED_DOCUMENTS.map((d) => ({ id: d.id, label: d.label }))} />}
        {step === 4 &&
          (paid || receiptSent ? (
            <div>
              <p className="text-[1.125rem] font-bold text-forest">{free ? "This course is free" : paid ? "Your payment is approved" : "Your receipt is being checked"}</p>
              <p className="mt-1.5 text-stone">{paid ? "There is nothing to pay." : "You will get an email when it has been checked."}</p>
              <PillLink href={at(5)} className="mt-6">
                Continue to review
              </PillLink>
            </div>
          ) : (
            <>
              {reg.paymentStatus === "failed" && (
                <Note tone="problem" title="Your last receipt was not accepted">
                  {reg.adminNotes || "Check the amount and the account, then upload a clear receipt."}
                </Note>
              )}
              <PayStep entityType="training_application" entityId={id!} amount={reg.programmeFee ?? 0} tiers={reg.feeTiers} nextHref={at(5)} />
            </>
          ))}
        {step === 5 && (
          <>
            <Note title="Your registration is complete">{receiptSent ? "Your receipt is being checked. You will get an email when it is approved, then staff confirm your place." : "Staff will confirm your place, and the answer appears under My training."}</Note>
            <Summary
              rows={[
                { label: "Course", value: reg.programmeLabel },
                { label: "Venue", value: reg.venue || "To be announced" },
                { label: "Name", value: `${reg.firstName} ${reg.lastName}`, editHref: at(2) },
                { label: "Phone", value: reg.phone },
                { label: "Payment", value: free ? "Free" : `${naira(reg.paymentAmount ?? 0)}, ${paid ? "approved" : "receipt being checked"}` },
              ]}
            />
            <PillLink href={dashboard} className="mt-7">
              Go to my training
            </PillLink>
          </>
        )}
      </Panel>
    </Page>
  );
}
