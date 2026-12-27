import type { Metadata } from "next";
import { OpenDocument } from "@/components/admin/ApplicationActions";
import { forStaff } from "@/components/admin/guard";
import { ListFilter, money, Pages, RecordList, RecordRow, shortDate } from "@/components/admin/lists";
import { PaymentDecision } from "@/components/admin/PaymentDecision";
import { PAYMENT_STATUS } from "@/components/admin/status";
import { Page, PageHead } from "@/components/portal/ui";
import { Tag } from "@/components/site/ui";
import { getAdminPaymentList } from "@/features/payments";

export const metadata: Metadata = { title: "Payments" };

const PATH = "/admin/payments";
const OPTIONS: Array<[string, string]> = [
  ["all", "All"],
  ["pending_approval", "To check"],
  ["pending_receipt", "No receipt yet"],
  ["successful", "Paid"],
  ["failed", "Not accepted"],
];
const KIND = { application: "Postgraduate application", training_application: "Training", elearning_enrollment: "E-learning" };

export default async function AdminPaymentsPage({ searchParams }: { searchParams: Promise<{ status?: string; search?: string; page?: string }> }) {
  const query = await searchParams;
  const status = OPTIONS.some(([v]) => v === query.status) ? query.status! : "all";
  const search = query.search ?? "";
  const { payments, total, page, limit } = await forStaff(PATH, () => getAdminPaymentList({ status, search, page: Number(query.page) || 1 }));

  return (
    <Page>
      <PageHead title="Payments">Compare each receipt with the bank account before you approve it.</PageHead>
      <ListFilter path={PATH} options={OPTIONS} status={status} search={search} placeholder="Name, email or programme" />
      <RecordList empty={search ? `Nothing matches “${search}”.` : "There are no payments here."}>
        {payments.map((p) => (
          <RecordRow
            key={p.id}
            title={`${p.applicantName}, ${money(p.amount)}`}
            lines={[`${KIND[p.entityType]}: ${p.programmeName}`, p.applicantEmail, p.receiptUploadedAt ? `Receipt sent ${shortDate(p.receiptUploadedAt)}` : `Started ${shortDate(p.createdAt)}`, p.adminNotes ? `Note: ${p.adminNotes}` : null]}
            tag={<Tag tone={PAYMENT_STATUS[p.status].tone}>{PAYMENT_STATUS[p.status].label}</Tag>}
            actions={
              <>
                {p.receiptUploadedAt && <OpenDocument url={`/api/admin/payments/${p.id}/receipt`} field="receiptUrl" text="Open receipt" label={`receipt from ${p.applicantName}`} />}
                {p.status === "pending_approval" && <PaymentDecision id={p.id} name={p.applicantName} what={`${money(p.amount)} for ${p.programmeName}`} />}
              </>
            }
          />
        ))}
      </RecordList>
      <Pages path={PATH} page={page} total={total} perPage={limit} query={{ ...(status !== "all" ? { status } : {}), ...(search ? { search } : {}) }} />
    </Page>
  );
}
