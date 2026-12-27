import { redirect } from "next/navigation";
import { openWorkspace } from "@/features/elearning/open-workspace";

/** Opens the course at the first module that is not finished. */
export default async function CourseEntryPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const workspace = await openWorkspace(courseId);
  redirect(`/elearning/course/${courseId}/module/${workspace.selectedModule.id}`);
}
