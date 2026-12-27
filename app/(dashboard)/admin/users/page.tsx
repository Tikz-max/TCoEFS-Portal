import type { Metadata } from "next";
import { forStaff } from "@/components/admin/guard";
import { ApproveCoordinator } from "@/components/admin/ApproveCoordinator";
import { RecordList, RecordRow, shortDate } from "@/components/admin/lists";
import { Page, PageHead } from "@/components/portal/ui";
import { getPendingCoordinators } from "@/features/admin";

export const metadata: Metadata = { title: "Coordinators" };

export default async function AdminUsersPage() {
  const people = await forStaff("/admin/users", getPendingCoordinators);
  return (
    <Page>
      <PageHead title="Coordinators to approve">New training and e-learning coordinators cannot sign in until an administrator approves them.</PageHead>
      <RecordList empty="Nobody is waiting for approval.">
        {people.map((p) => (
          <RecordRow key={p.userId} title={p.fullName} lines={[p.email, `${p.role === "training_coordinator" ? "Training coordinator" : "E-learning coordinator"}, registered ${shortDate(p.createdAt)}`]} actions={<ApproveCoordinator userId={p.userId} name={p.fullName} />} />
        ))}
      </RecordList>
    </Page>
  );
}
