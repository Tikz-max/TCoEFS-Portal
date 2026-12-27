import type { Metadata } from "next";
import { forStaff } from "@/components/admin/guard";
import { BackLink } from "@/components/admin/lists";
import { ProgrammeForm } from "@/components/admin/ProgrammeForm";
import { Page, PageHead, Panel } from "@/components/portal/ui";
import { getAdminPostgraduateProgramme } from "@/features/postgraduate/catalogue";

export const metadata: Metadata = { title: "Edit programme" };

export default async function AdminProgrammePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { programme: p } = await forStaff(`/admin/postgraduate/${id}`, () => getAdminPostgraduateProgramme(id), "/admin/postgraduate");
  return (
    <Page>
      <BackLink href="/admin/postgraduate">All programmes</BackLink>
      <PageHead title={p.title} />
      <Panel>
        <ProgrammeForm
          id={p.id}
          initial={{
            title: p.title,
            slug: p.slug,
            code: p.code ?? "",
            status: p.status,
            deadline: p.deadline ?? "",
            startDate: p.start_date ?? "",
            mode: p.mode ?? "",
            duration: p.duration ?? "",
            fee: String(p.fees ?? 0),
            overview: p.overview ?? "",
            eligibility: p.eligibility ?? "",
            outcomes: (p.outcomes ?? []).join("\n"),
            objectives: (p.programme_objectives ?? []).join("\n"),
            modules: (p.core_modules ?? []).join("\n"),
            careers: (p.career_outcomes ?? []).join("\n"),
            pgdRequirements: p.pgd_admission_requirements ?? "",
            mscRequirements: p.msc_admission_requirements ?? "",
            registrationInfo: p.registration_info ?? "",
            requiredDocuments: (p.required_documents ?? []).join("\n"),
          }}
        />
      </Panel>
    </Page>
  );
}
