import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead, Panel } from "@/components/portal/ui";
import { Facts, PillLink, Tag } from "@/components/site/ui";
import { naira } from "@/components/training/workspace-ui";
import { buildTrainingStepHref } from "@/features/training/routes";
import { getTrainingWorkspaceSnapshot } from "@/features/training/workspace";

export const metadata: Metadata = { title: "Training payments" };

const STATUS = {
  none: { label: "Not paid", tone: "amber" },
  pending_receipt: { label: "Receipt needed", tone: "amber" },
  pending_approval: { label: "Being checked", tone: "blue" },
  failed: { label: "Not accepted", tone: "red" },
  successful: { label: "Approved", tone: "green" },
} as const;

export default async function TrainingPaymentPage() {
  let workspace;
  try {
    workspace = await getTrainingWorkspaceSnapshot({ registrationId: null });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/training/payment");
    throw error;
  }
  const payments = workspace.registrations.filter((r) => r.portalState !== "registration_incomplete" && r.fee > 0);

  return (
    <Page>
      <PageHead title="Payments">Every course fee and where its payment stands.</PageHead>
      {payments.length === 0 ? (
        <EmptyPanel title="No payments yet">When you register for a course with a fee, it appears here.</EmptyPanel>
      ) : (
        <div className="space-y-5">
          {payments.map((r) => {
            const status = STATUS[r.paymentStatus];
            const needsAction = r.paymentStatus !== "successful" && r.paymentStatus !== "pending_approval" && r.portalState !== "registration_rejected";
            return (
              <Panel key={r.applicationId} title={r.title} action={<Tag tone={status.tone}>{status.label}</Tag>}>
                <Facts
                  rows={[
                    { label: "Fee", value: naira(r.fee) },
                    ...(r.receiptUploadedAt ? [{ label: "Receipt sent", value: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(r.receiptUploadedAt)) }] : []),
                    ...(r.adminNotes ? [{ label: "Note from staff", value: r.adminNotes }] : []),
                  ]}
                />
                {needsAction && (
                  <PillLink href={buildTrainingStepHref(4, r.applicationId)} className="mt-5">
                    {r.paymentStatus === "failed" ? "Upload a new receipt" : "Pay now"}
                  </PillLink>
                )}
              </Panel>
            );
          })}
        </div>
      )}
    </Page>
  );
}
