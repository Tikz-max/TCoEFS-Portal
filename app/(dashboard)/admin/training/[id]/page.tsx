import type { Metadata } from "next";
import { DeleteRecord } from "@/components/admin/DeleteRecord";
import { forStaff } from "@/components/admin/guard";
import { BackLink } from "@/components/admin/lists";
import { APPLICATION_STATUS, PAYMENT_STATUS, TRAINING_STATUS } from "@/components/admin/status";
import { CourseForm } from "@/components/admin/training/CourseForm";
import { IssueCertificate } from "@/components/admin/training/IssueCertificate";
import { MaterialUpload } from "@/components/admin/training/MaterialUpload";
import { RegistrationDecision } from "@/components/admin/training/RegistrationDecision";
import { ScheduleEditor } from "@/components/admin/training/ScheduleEditor";
import { Page, PageHead, Panel } from "@/components/portal/ui";
import { Tag } from "@/components/site/ui";
import { getAdminTrainingDetail, getTrainingAdminLayoutUser } from "@/features/training/workspace";

export const metadata: Metadata = { title: "Manage course" };

const PHASE = { pre_training: "Before the course", session: "During the course", post_training: "After the course" };

export default async function AdminTrainingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [user, detail] = await forStaff(`/admin/training/${id}`, () => Promise.all([getTrainingAdminLayoutUser(), getAdminTrainingDetail(id)]), "/admin/training");
  const t = detail.training;
  const mayManage = user.role === "super_admin" || user.role === "admin";

  return (
    <Page>
      <BackLink href="/admin/training">All courses</BackLink>
      <PageHead title={t.title} actions={<Tag tone={TRAINING_STATUS[t.status].tone}>{TRAINING_STATUS[t.status].label}</Tag>}>
        {`${detail.registrations.length} registered, ${detail.paidRegistrations} paid${t.capacity ? `, ${t.capacity} places` : ""}`}
      </PageHead>
      <div className="space-y-6">
        <Panel title="Registrations">
          {detail.registrations.some((r) => r.applicationStatus === "approved") && t.status !== "completed" && <p className="mb-4 text-stone">To issue certificates, set the course status to Completed under Course details.</p>}
          {detail.registrations.length === 0 ? (
            <p className="text-stone">Nobody has registered yet.</p>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {detail.registrations.map((r) => (
                <li key={r.id} className="flex flex-col gap-3 py-4 last:pb-0 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{r.participantName}</p>
                    {r.email && <p className="text-[0.9375rem] text-stone [overflow-wrap:anywhere]">{r.email}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Tag tone={PAYMENT_STATUS[r.paymentStatus as keyof typeof PAYMENT_STATUS].tone}>{PAYMENT_STATUS[r.paymentStatus as keyof typeof PAYMENT_STATUS].label}</Tag>
                    <Tag tone={APPLICATION_STATUS[r.applicationStatus].tone}>{r.applicationStatus === "approved" ? "Confirmed" : APPLICATION_STATUS[r.applicationStatus].label}</Tag>
                  </div>
                  {r.portalState === "completed" && <IssueCertificate registrationId={r.id} name={r.participantName} />}
                  {r.portalState === "completed_with_certificate" && <Tag tone="green">Certificate issued</Tag>}
                  {(r.applicationStatus === "pending" || r.applicationStatus === "review") && (
                    <div className="flex flex-wrap gap-2">
                      <RegistrationDecision id={r.id} name={r.participantName} course={t.title} paid={r.paymentStatus === "successful"} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Schedule">
          <ScheduleEditor trainingId={t.id} initial={t.schedule ?? []} />
        </Panel>

        <Panel title="Materials">
          {detail.materials.length > 0 && (
            <ul className="mb-7 divide-y divide-line border-y border-line">
              {detail.materials.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="font-bold">{m.title}</p>
                    <p className="text-[0.9375rem] text-stone [overflow-wrap:anywhere]">
                      {PHASE[m.phase]}, {m.fileName}
                    </p>
                  </div>
                  <DeleteRecord url={`/api/admin/training/materials/${m.id}`} name={m.title} />
                </li>
              ))}
            </ul>
          )}
          <MaterialUpload trainingId={t.id} />
        </Panel>

        {mayManage && (
          <Panel title="Course details" action={detail.canDelete ? <DeleteRecord url={`/api/admin/training/${t.id}`} name={t.title} backTo="/admin/training" label="Delete course" /> : undefined}>
            <CourseForm
              id={t.id}
              initial={{
                title: t.title,
                slug: t.slug,
                description: t.description,
                breadcrumbLabel: t.breadcrumbLabel ?? "",
                categoryLabel: t.categoryLabel ?? "",
                modeLabel: t.modeLabel ?? "",
                durationLabel: t.durationLabel ?? "",
                feeSubLabel: t.feeSubLabel ?? "",
                registrationDeadline: t.registrationDeadline ?? "",
                outcomes: (t.outcomes ?? []).join("\n"),
                audience: (t.audience ?? []).join("\n"),
                contactEmail: t.contactEmail ?? "",
                contactPhone: t.contactPhone ?? "",
                venue: t.venue ?? "",
                fees: String(t.fees),
                capacity: t.capacity == null ? "" : String(t.capacity),
                status: t.status,
                feeType: t.feeType ?? "single",
                feeTiers: (t.feeTiers ?? []).map((f) => `${f.label} | ${f.amount}`).join("\n"),
              }}
            />
          </Panel>
        )}
      </div>
    </Page>
  );
}
