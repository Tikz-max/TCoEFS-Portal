import type { Metadata } from "next";
import { DeleteRecord } from "@/components/admin/DeleteRecord";
import { CourseContent } from "@/components/admin/elearning/CourseContent";
import { CourseDetailsForm } from "@/components/admin/elearning/CourseDetailsForm";
import { forStaff } from "@/components/admin/guard";
import { BackLink } from "@/components/admin/lists";
import { COURSE_STATUS } from "@/components/admin/status";
import { Page, PageHead, Panel } from "@/components/portal/ui";
import { Tag } from "@/components/site/ui";
import { getAdminCourseQuizzes, getAdminElearningCourse } from "@/features/elearning";

export const metadata: Metadata = { title: "Edit online course" };

export default async function AdminElearningCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ course, canDelete }, quizzes] = await forStaff(`/admin/elearning/${id}`, () => Promise.all([getAdminElearningCourse(id), getAdminCourseQuizzes(id)]), "/admin/elearning");
  return (
    <Page>
      <BackLink href="/admin/elearning">All online courses</BackLink>
      <PageHead title={course.title} actions={<Tag tone={COURSE_STATUS[course.status].tone}>{COURSE_STATUS[course.status].label}</Tag>}>
        {`${course.enrollmentCount} ${course.enrollmentCount === 1 ? "learner" : "learners"}`}
      </PageHead>
      <div className="space-y-6">
        <Panel title="Modules and quizzes">
          <CourseContent courseId={course.id} modules={[...course.modules].sort((a, b) => a.order - b.order)} quizzes={quizzes} />
        </Panel>
        <Panel title="Course details" action={canDelete ? <DeleteRecord url={`/api/elearning/courses/${course.id}`} name={course.title} backTo="/admin/elearning" label="Delete course" /> : undefined}>
          <CourseDetailsForm id={course.id} initial={{ title: course.title, description: course.description ?? "", status: course.status }} />
        </Panel>
      </div>
    </Page>
  );
}
