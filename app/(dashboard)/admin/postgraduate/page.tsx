import type { Metadata } from "next";
import { CreatePanel } from "@/components/admin/CreatePanel";
import { DeleteRecord } from "@/components/admin/DeleteRecord";
import { forStaff } from "@/components/admin/guard";
import { money, RecordList, RecordRow } from "@/components/admin/lists";
import { ProgrammeForm } from "@/components/admin/ProgrammeForm";
import { PROGRAMME_STATUS } from "@/components/admin/status";
import { Page, PageHead } from "@/components/portal/ui";
import { Tag } from "@/components/site/ui";
import { applicationFee, getAdminPostgraduateProgrammes, getPostgraduateAdminLayoutUser } from "@/features/postgraduate/catalogue";

export const metadata: Metadata = { title: "Postgraduate programmes" };

export default async function AdminPostgraduatePage() {
  const [user, programmes] = await forStaff("/admin/postgraduate", () => Promise.all([getPostgraduateAdminLayoutUser(), getAdminPostgraduateProgrammes()]));
  const mayDelete = user.role === "super_admin" || user.role === "admin";

  return (
    <Page>
      <PageHead title="Postgraduate programmes">What applicants see on the public site.</PageHead>
      <CreatePanel label="Add a programme">
        <ProgrammeForm />
      </CreatePanel>
      <RecordList empty="No programmes yet.">
        {programmes.map((p) => (
          <RecordRow
            key={p.id}
            title={p.title}
            href={`/admin/postgraduate/${p.id}`}
            lines={[[p.code, p.mode].filter(Boolean).join(", "), `${money(applicationFee(p.fees))} application fee${p.deadline ? `, closes ${p.deadline}` : ""}`]}
            tag={<Tag tone={PROGRAMME_STATUS[p.status].tone}>{PROGRAMME_STATUS[p.status].label}</Tag>}
            actions={mayDelete && p.canDelete ? <DeleteRecord url={`/api/admin/postgraduate/${p.id}`} name={p.title} /> : undefined}
          />
        ))}
      </RecordList>
    </Page>
  );
}
