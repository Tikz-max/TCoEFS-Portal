import type { Metadata } from "next";
import { CreatePanel } from "@/components/admin/CreatePanel";
import { DeleteRecord } from "@/components/admin/DeleteRecord";
import { forStaff } from "@/components/admin/guard";
import { money, RecordList, RecordRow } from "@/components/admin/lists";
import { TRAINING_STATUS } from "@/components/admin/status";
import { CourseForm } from "@/components/admin/training/CourseForm";
import { Page, PageHead } from "@/components/portal/ui";
import { Tag } from "@/components/site/ui";
import { getAdminTrainingList, getTrainingAdminLayoutUser } from "@/features/training/workspace";

export const metadata: Metadata = { title: "Training courses" };

export default async function AdminTrainingPage() {
  const [user, trainings] = await forStaff("/admin/training", () => Promise.all([getTrainingAdminLayoutUser(), getAdminTrainingList()]));
  const mayManage = user.role === "super_admin" || user.role === "admin";

  return (
    <Page>
      <PageHead title="Training courses">Open a course to edit its details, schedule and materials.</PageHead>
      {mayManage && (
        <CreatePanel label="Add a course">
          <CourseForm />
        </CreatePanel>
      )}
      <RecordList empty="No training courses yet.">
        {trainings.map((t) => (
          <RecordRow
            key={t.id}
            title={t.title}
            href={`/admin/training/${t.id}`}
            lines={[
              `${t.fees > 0 ? money(t.fees) : "Free"}${t.venue ? `, ${t.venue}` : ""}`,
              `${t.registrations} registered, ${t.paidRegistrations} paid${t.capacity ? `, ${t.capacity} places` : ""}`,
              `${t.materials} ${t.materials === 1 ? "material" : "materials"}`,
            ]}
            tag={<Tag tone={TRAINING_STATUS[t.status].tone}>{TRAINING_STATUS[t.status].label}</Tag>}
            actions={mayManage && t.canDelete ? <DeleteRecord url={`/api/admin/training/${t.id}`} name={t.title} /> : undefined}
          />
        ))}
      </RecordList>
    </Page>
  );
}
