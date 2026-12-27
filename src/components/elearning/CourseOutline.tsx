import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { Panel, Progress } from "@/components/portal/ui";
import type { getLearnerCourseWorkspace } from "@/features/elearning/experience";

type Workspace = Awaited<ReturnType<typeof getLearnerCourseWorkspace>>;

export function CourseOutline({ workspace, courseId }: { workspace: Workspace; courseId: string }) {
  const { course, modules } = workspace;
  return (
    <Panel title="Modules">
      <Progress value={course.progressPercent} label="Course progress" />
      <p className="mb-3 mt-1.5 text-[0.875rem] text-stone">
        {course.completedModules} of {course.totalModules} done
      </p>
      <ol className="-mx-2 space-y-0.5">
        {modules.map((m, i) => (
          <li key={m.id}>
            <Link href={`/elearning/course/${courseId}/module/${m.id}`} aria-current={m.current ? "page" : undefined} className={`flex min-h-11 items-start gap-3 rounded-[6px] px-2 py-2.5 leading-snug ${m.current ? "bg-mist font-bold text-forest" : "font-medium hover:bg-mist"}`}>
              {m.completed ? <CheckCircle2 aria-label="Done" className="mt-px size-5 shrink-0 text-pine" /> : <Circle aria-label="Not done" className="mt-px size-5 shrink-0 text-[#a9b8b0]" />}
              <span>
                {i + 1}. {m.title}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
