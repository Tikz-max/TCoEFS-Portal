import type { Metadata } from "next";
import { CreatePanel } from "@/components/admin/CreatePanel";
import { DeleteRecord } from "@/components/admin/DeleteRecord";
import { CourseDetailsForm } from "@/components/admin/elearning/CourseDetailsForm";
import { forStaff } from "@/components/admin/guard";
import { RecordList, RecordRow } from "@/components/admin/lists";
import { COURSE_STATUS } from "@/components/admin/status";
import { Page, PageHead } from "@/components/portal/ui";
import { Tag } from "@/components/site/ui";
import { getAdminElearningCourses } from "@/features/elearning";

export const metadata: Metadata = { title: "Online courses" };

export default async function AdminElearningPage() {
  const courses = await forStaff("/admin/elearning", getAdminElearningCourses);
  return (
    <Page>
      <PageHead title="Online courses">Open a course to add modules and quizzes.</PageHead>
      <CreatePanel label="Add a course">
        <CourseDetailsForm />
      </CreatePanel>
      <RecordList empty="No online courses yet.">
        {courses.map((c) => (
          <RecordRow
            key={c.id}
            title={c.title}
            href={`/admin/elearning/${c.id}`}
            lines={[`${c.moduleCount} modules, ${c.quizCount} quizzes, ${c.enrollmentCount} learners`, `By ${c.creatorName}`]}
            tag={<Tag tone={COURSE_STATUS[c.status].tone}>{COURSE_STATUS[c.status].label}</Tag>}
            actions={c.canDelete ? <DeleteRecord url={`/api/elearning/courses/${c.id}`} name={c.title} /> : undefined}
          />
        ))}
      </RecordList>
    </Page>
  );
}
