import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DocumentList } from "@/components/apply/DocumentList";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead, Panel, Progress } from "@/components/portal/ui";
import { getApplicantDashboardSnapshot, REQUIRED_DOCUMENTS } from "@/features/applications";

export const metadata: Metadata = { title: "My documents" };

export default async function ApplicantDocumentsPage() {
  let app;
  try {
    app = await getApplicantDashboardSnapshot();
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/applicant/documents");
    throw error;
  }
  const locked = app.submitted || app.applicationState !== "in_progress";

  return (
    <Page className="max-w-[60rem]">
      <PageHead title="Documents">{locked ? undefined : "PDF, JPG or PNG, up to 10 MB each."}</PageHead>
      {!app.applicationId ? (
        <EmptyPanel title="Start an application first" action={{ label: "Start application", href: "/applicant/application/1" }}>
          Your documents are kept with your application. You can upload them as soon as you choose a programme.
        </EmptyPanel>
      ) : (
        <Panel title={`${app.uploadedDocuments} of ${app.requiredDocuments} uploaded`}>
          <div className="mb-5">
            <Progress value={Math.round((app.uploadedDocuments / app.requiredDocuments) * 100)} label="Documents uploaded" />
          </div>
          <DocumentList locked={locked} items={REQUIRED_DOCUMENTS.map((d) => ({ type: d.type, label: d.label, uploaded: !app.missingDocuments.includes(d.label) }))} />
          {locked && <p className="mt-4 text-stone">These documents were sent with your application and can no longer be changed.</p>}
        </Panel>
      )}
    </Page>
  );
}
