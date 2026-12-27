"use client";

import { useRouter } from "next/navigation";
import { call, lines, RecordForm, type FieldSpec } from "./kit";

const FIELDS: FieldSpec[] = [
  { name: "title", label: "Programme title", required: true, wide: true },
  { name: "code", label: "Programme code", required: true },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      ["draft", "Draft, hidden from the public"],
      ["published", "Open for applications"],
      ["closing_soon", "Open, closing soon"],
      ["closed", "Closed"],
    ],
  },
  { name: "deadline", label: "Application deadline", required: true, hint: "For example 30 June 2027" },
  { name: "startDate", label: "Start date", required: true },
  { name: "mode", label: "How it is taught", required: true, hint: "For example Full-time, on campus" },
  { name: "duration", label: "Length", required: true, hint: "For example 18 months full-time" },
  { name: "fee", label: "Application fee in naira", type: "number", required: true, hint: "0 charges the standard ₦25,000." },
  { name: "slug", label: "Web address name", hint: "Leave empty to use the title. Changing it breaks old links." },
  { name: "overview", label: "Overview", required: true, type: "area", rows: 5 },
  { name: "eligibility", label: "Who can apply", required: true, type: "area", rows: 3 },
  { name: "outcomes", label: "What students learn, one per line", type: "area" },
  { name: "objectives", label: "Aims of the programme, one per line", type: "area" },
  { name: "modules", label: "Core modules, one per line", type: "area" },
  { name: "careers", label: "Careers, one per line", type: "area" },
  { name: "pgdRequirements", label: "Entry requirements for the PGD", type: "area", rows: 3 },
  { name: "mscRequirements", label: "Entry requirements for the master's", type: "area", rows: 3 },
  { name: "registrationInfo", label: "How to apply and register", type: "area", rows: 3 },
  { name: "requiredDocuments", label: "Documents to prepare, one per line", type: "area" },
];

const EMPTY = { ...Object.fromEntries(FIELDS.map((f) => [f.name, ""])), status: "draft" };

export function ProgrammeForm({ id, initial = EMPTY }: { id?: string; initial?: Record<string, string> }) {
  const router = useRouter();
  return (
    <RecordForm
      fields={FIELDS}
      initial={initial}
      submitLabel={id ? "Save programme" : "Add programme"}
      onSubmit={async (v) => {
        const body = {
          title: v.title,
          slug: v.slug,
          code: v.code,
          status: v.status,
          deadline: v.deadline,
          start_date: v.startDate,
          mode: v.mode,
          duration: v.duration,
          fees: Number(v.fee || 0),
          overview: v.overview,
          eligibility: v.eligibility,
          outcomes: lines(v.outcomes),
          required_documents: lines(v.requiredDocuments),
          programme_objectives: lines(v.objectives),
          core_modules: lines(v.modules),
          career_outcomes: lines(v.careers),
          pgd_admission_requirements: v.pgdRequirements,
          msc_admission_requirements: v.mscRequirements,
          registration_info: v.registrationInfo,
        };
        if (id) return call(`/api/admin/postgraduate/${id}`, "PATCH", body);
        const made = await call<{ id: string }>("/api/admin/postgraduate", "POST", body);
        router.push(`/admin/postgraduate/${made.id}`);
      }}
    />
  );
}
