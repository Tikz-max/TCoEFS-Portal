"use client";

import { useRouter } from "next/navigation";
import { call, RecordForm, type FieldSpec } from "../kit";

const BASE: FieldSpec[] = [
  { name: "title", label: "Course title", required: true, wide: true },
  { name: "description", label: "What the course covers", type: "area", rows: 6, required: true },
];
const STATUS: FieldSpec = {
  name: "status",
  label: "Status",
  type: "select",
  options: [
    ["draft", "Draft, hidden from learners"],
    ["pending_publish", "Ready, waiting for approval"],
    ["published", "Published"],
    ["archived", "Archived"],
  ],
};

export function CourseDetailsForm({ id, initial = { title: "", description: "" } }: { id?: string; initial?: Record<string, string> }) {
  const router = useRouter();
  return (
    <RecordForm
      fields={id ? [...BASE, STATUS] : BASE}
      initial={initial}
      submitLabel={id ? "Save course" : "Add course"}
      onSubmit={async (v) => {
        if (id) return call(`/api/elearning/courses/${id}`, "PATCH", v);
        const made = await call<{ courseId: string }>("/api/elearning/courses", "POST", v);
        router.push(`/admin/elearning/${made.courseId}`);
      }}
    />
  );
}
