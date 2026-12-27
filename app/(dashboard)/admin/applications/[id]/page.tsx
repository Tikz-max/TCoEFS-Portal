import type { Metadata } from "next";
import { ApplicationDecision, OpenDocument } from "@/components/admin/ApplicationActions";
import { forStaff } from "@/components/admin/guard";
import { BackLink, money, shortDate } from "@/components/admin/lists";
import { APPLICATION_STATUS, PAYMENT_STATUS } from "@/components/admin/status";
import { Page, PageHead, Panel, WithAside } from "@/components/portal/ui";
import { Facts, Tag } from "@/components/site/ui";
import { getAdminApplicationDetail } from "@/features/admin";
import { REQUIRED_DOCUMENTS } from "@/features/applications";

export const metadata: Metadata = { title: "Application" };

export default async function AdminApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await forStaff(`/admin/applications/${id}`, () => getAdminApplicationDetail(id), "/admin/applications");
  const state = APPLICATION_STATUS[a.status];
  const open = a.status === "pending" || a.status === "review";
  const pay = !a.payment ? "none" : a.payment.status === "pending" ? (a.payment.receiptUploadedAt ? "pending_approval" : "pending_receipt") : (a.payment.status as "successful" | "failed");

  return (
    <Page>
      <BackLink href="/admin/applications">All applications</BackLink>
      <PageHead title={a.applicantName} actions={<Tag tone={state.tone}>{state.label}</Tag>}>
        {a.programmeTitle}
      </PageHead>
      <WithAside
        aside={
          <>
            {open && (
              <Panel title="Decision">
                <ApplicationDecision id={a.id} name={a.applicantName} programme={a.programmeTitle} finished={a.status === "review"} />
              </Panel>
            )}
            <Panel title="Applicant">
              <Facts
                rows={[
                  { label: "Email", value: a.applicantEmail ? <a href={`mailto:${a.applicantEmail}`} className="text-leaf underline [overflow-wrap:anywhere]">{a.applicantEmail}</a> : "Not known" },
                  { label: "Phone", value: a.phone || "Not given" },
                  { label: "Started", value: shortDate(a.createdAt) },
                ]}
              />
            </Panel>
            <Panel title="Payment">
              <Facts
                rows={[
                  { label: "Status", value: PAYMENT_STATUS[pay].label },
                  ...(a.payment ? [{ label: "Amount", value: money(a.payment.amount) }] : []),
                  ...(a.payment?.receiptUploadedAt ? [{ label: "Receipt sent", value: shortDate(a.payment.receiptUploadedAt) }] : []),
                ]}
              />
            </Panel>
          </>
        }
      >
        <Panel title="Documents">
          <ul className="divide-y divide-line border-t border-line">
            {REQUIRED_DOCUMENTS.map((d) => {
              const file = a.documents.find((x) => x.documentType === d.type);
              return (
                <li key={d.type} className="flex min-h-14 flex-wrap items-center justify-between gap-3 py-3">
                  <span className="font-semibold">{d.label}</span>
                  {file ? <OpenDocument url={`/api/admin/applications/${a.id}/documents/${file.id}`} field="documentUrl" label={d.label} /> : <span className="text-stone">Not uploaded</span>}
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Personal statement">
          <p className="max-w-[70ch] whitespace-pre-line leading-relaxed [overflow-wrap:anywhere]">{a.personalStatement || "Not written yet."}</p>
        </Panel>
      </WithAside>
    </Page>
  );
}
