import type { Metadata } from "next";
import { forStaff } from "@/components/admin/guard";
import { ListFilter, RecordList, RecordRow, shortDate } from "@/components/admin/lists";
import { APPLICATION_STATUS } from "@/components/admin/status";
import { Page, PageHead } from "@/components/portal/ui";
import { Tag } from "@/components/site/ui";
import { getAdminApplications } from "@/features/admin";

export const metadata: Metadata = { title: "Applications" };

const PATH = "/admin/applications";
const OPTIONS: Array<[string, string]> = [
  ["all", "All"],
  ["review", "To decide"],
  ["pending", "Not finished"],
  ["approved", "Approved"],
  ["rejected", "Not approved"],
];

export default async function AdminApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string; search?: string }> }) {
  const query = await searchParams;
  const status = OPTIONS.some(([v]) => v === query.status) ? query.status! : "all";
  const search = query.search ?? "";
  const rows = await forStaff(PATH, () => getAdminApplications({ status, search }));

  return (
    <Page>
      <PageHead title="Applications">Postgraduate applications, newest first.</PageHead>
      <ListFilter path={PATH} options={OPTIONS} status={status} search={search} placeholder="Name, email or programme" />
      <RecordList empty={search ? `Nothing matches “${search}”.` : "There are no applications here."}>
        {rows.map((a) => (
          <RecordRow
            key={a.id}
            title={a.applicantName}
            href={`${PATH}/${a.id}`}
            lines={[a.programmeTitle.startsWith("unselected") ? "No programme chosen yet" : a.programmeTitle, a.applicantEmail, `Started ${shortDate(a.createdAt)}`]}
            tag={<Tag tone={APPLICATION_STATUS[a.status].tone}>{APPLICATION_STATUS[a.status].label}</Tag>}
          />
        ))}
      </RecordList>
    </Page>
  );
}
