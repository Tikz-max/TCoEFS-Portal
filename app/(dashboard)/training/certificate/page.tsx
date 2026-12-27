import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CertificateCard } from "@/components/portal/CertificateCard";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead, Panel } from "@/components/portal/ui";
import { getTrainingWorkspaceSnapshot } from "@/features/training/workspace";

export const metadata: Metadata = { title: "Training certificates" };

export default async function TrainingCertificatePage() {
  let workspace;
  try {
    workspace = await getTrainingWorkspaceSnapshot({ registrationId: null });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/training/certificate");
    throw error;
  }
  const finished = workspace.registrations.filter((r) => r.portalState === "completed" || r.portalState === "completed_with_certificate");

  return (
    <Page>
      <PageHead title="Training certificates">Share the proof page with an employer to show a certificate is genuine.</PageHead>
      {finished.length === 0 ? (
        <EmptyPanel title="No certificates yet">When you complete a course and your certificate is issued, it appears here.</EmptyPanel>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {finished.map((r) =>
            r.certificateNumber ? (
              <CertificateCard key={r.applicationId} title={r.title} number={r.certificateNumber} />
            ) : (
              <Panel key={r.applicationId} title={r.title}>
                <p className="text-stone">You completed this course. Your certificate has not been issued yet.</p>
              </Panel>
            ),
          )}
        </div>
      )}
    </Page>
  );
}
