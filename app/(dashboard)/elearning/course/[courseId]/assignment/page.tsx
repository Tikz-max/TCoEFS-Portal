import { redirect } from "next/navigation";

/** The portal does not collect assignments, so old links open the course. */
export default async function AssignmentPage({ params }: { params: Promise<{ courseId: string }> }) {
  redirect(`/elearning/course/${(await params).courseId}`);
}
