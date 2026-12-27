import type { Metadata } from "next";
import { forStaff } from "@/components/admin/guard";
import { ListFilter, RecordList, RecordRow, shortDate } from "@/components/admin/lists";
import { APPLICATION_STATUS, PAYMENT_STATUS } from "@/components/admin/status";
import { RegistrationDecision } from "@/components/admin/training/RegistrationDecision";
import { Page, PageHead } from "@/components/portal/ui";
import { Tag } from "@/components/site/ui";
import { getAdminTrainingRegistrations } from "@/features/training/workspace";

export const metadata: Metadata = { title: "Training registrations" };

const PATH = "/admin/training/registrations";
const OPTIONS: Array<[string, string]> = [
  ["all", "All"],
  ["review", "To decide"],
  ["pending", "Not finished"],
  ["approved", "Confirmed"],
  ["rejected", "Not approved"],
];

export default async function AdminTrainingRegistrationsPage({ searchParams }: { searchParams: Promise<{ status?: string; search?: string }> }) {
  const query = await searchParams;
  const status = OPTIONS.some(([v]) => v === query.status) ? query.status! : "all";
  const search = query.search ?? "";
  const all = await forStaff(PATH, getAdminTrainingRegistrations);
  const rows = all.filter((r) => (status === "all" || r.applicationStatus === status) && [r.participantName, r.participantEmail, r.trainingTitle].join(" ").toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <Page>
      <PageHead title="Training registrations">Check that the fee is paid, then confirm the place.</PageHead>
      <ListFilter path={PATH} options={OPTIONS} status={status} search={search} placeholder="Name, email or course" />
      <RecordList empty={search ? `Nothing matches “${search}”.` : "There are no registrations here."}>
        {rows.map((r) => (
          <RecordRow
            key={r.id}
            title={r.participantName}
            lines={[r.trainingTitle, r.participantEmail, `Registered ${shortDate(r.enrolledAt)}`]}
            tag={
              <span className="flex flex-wrap gap-2">
                <Tag tone={PAYMENT_STATUS[r.paymentStatus].tone}>{PAYMENT_STATUS[r.paymentStatus].label}</Tag>
                {r.applicationStatus !== "review" && <Tag tone={APPLICATION_STATUS[r.applicationStatus].tone}>{r.applicationStatus === "approved" ? "Confirmed" : APPLICATION_STATUS[r.applicationStatus].label}</Tag>}
              </span>
            }
            actions={r.applicationStatus === "review" || r.applicationStatus === "pending" ? <RegistrationDecision id={r.id} name={r.participantName} course={r.trainingTitle} paid={r.paymentStatus === "successful"} /> : undefined}
          />
        ))}
      </RecordList>
    </Page>
  );
}
