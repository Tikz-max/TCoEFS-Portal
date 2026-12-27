import { redirect } from "next/navigation";
import { getLearnerCourseWorkspace } from "./experience";

/** Loads a course for its learner, or sends the visitor where they can fix what is missing. */
export async function openWorkspace(courseId: string, moduleId?: string) {
  try {
    return await getLearnerCourseWorkspace(courseId, moduleId);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "";
    if (reason === "UNAUTHENTICATED") redirect(`/login?redirect=${encodeURIComponent(`/elearning/course/${courseId}`)}`);
    if (["FORBIDDEN", "ACCESS_NOT_READY", "Course not found.", "Module not found."].includes(reason)) redirect("/elearning/dashboard");
    throw error;
  }
}
