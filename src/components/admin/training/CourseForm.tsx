"use client";

import { useRouter } from "next/navigation";
import { call, lines, RecordForm, type FieldSpec } from "../kit";

const FIELDS: FieldSpec[] = [
  { name: "title", label: "Course title", required: true, wide: true },
  { name: "categoryLabel", label: "Category", hint: "For example Food Processing" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      ["draft", "Draft, hidden from the public"],
      ["published", "Open for registration"],
      ["registration_closed", "Registration closed"],
      ["in_progress", "Under way"],
      ["completed", "Completed"],
      ["cancelled", "Cancelled"],
    ],
  },
  { name: "venue", label: "Venue" },
  { name: "modeLabel", label: "How it is taught", hint: "For example On site" },
  { name: "durationLabel", label: "Dates and length", hint: "For example 2 weeks, 18 to 29 May 2026" },
  { name: "registrationDeadline", label: "Last day to register", hint: "For example 15 May 2026" },
  {
    name: "feeType",
    label: "Fees",
    type: "select",
    options: [
      ["single", "One fee for everyone"],
      ["tiered", "Different fees for different groups"],
    ],
  },
  { name: "fees", label: "Fee in naira", type: "number", required: true, hint: "Enter 0 for a free course. With several groups, enter the lowest fee." },
  { name: "feeTiers", label: "Fee for each group, one per line", type: "area", rows: 3, hint: "Write the group, a | sign, then the amount: Students | 25000", when: (v) => v.feeType === "tiered" },
  { name: "feeSubLabel", label: "What the fee covers" },
  { name: "capacity", label: "Number of places", type: "number", hint: "Leave empty for no limit." },
  { name: "contactEmail", label: "Contact email", type: "email" },
  { name: "contactPhone", label: "Contact phone", type: "tel" },
  { name: "description", label: "Overview", type: "area", rows: 5, required: true },
  { name: "outcomes", label: "What people learn, one per line", type: "area" },
  { name: "audience", label: "Who it is for, one per line", type: "area" },
  { name: "breadcrumbLabel", label: "Short name", hint: "Used where the full title is too long." },
  { name: "slug", label: "Web address name", hint: "Leave empty to use the title. Changing it breaks old links." },
];

const EMPTY = { ...Object.fromEntries(FIELDS.map((f) => [f.name, ""])), status: "draft", feeType: "single" };

/** "Students | 25000" on each line becomes a list of fee groups. */
function readTiers(text: string) {
  return lines(text).map((line) => {
    const cut = line.lastIndexOf("|");
    const label = line.slice(0, cut).trim();
    const amount = Number(line.slice(cut + 1).replace(/[₦,\s]/g, ""));
    if (cut < 1 || !label || !(amount > 0)) throw new Error(`Check this fee: “${line}”. Write it as Students | 25000.`);
    return { label, amount };
  });
}

export function CourseForm({ id, initial = EMPTY }: { id?: string; initial?: Record<string, string> }) {
  const router = useRouter();
  return (
    <RecordForm
      fields={FIELDS}
      initial={initial}
      submitLabel={id ? "Save course" : "Add course"}
      onSubmit={async (v) => {
        const feeTiers = v.feeType === "tiered" ? readTiers(v.feeTiers) : [];
        if (v.feeType === "tiered" && feeTiers.length < 2) throw new Error("Add at least two fee groups, or choose one fee for everyone.");
        const { fees, capacity, outcomes, audience, ...rest } = v;
        const body = { ...rest, feeTiers, fees: Number(fees || 0), capacity: capacity ? Number(capacity) : null, outcomes: lines(outcomes), audience: lines(audience) };
        if (id) return call(`/api/admin/training/${id}`, "PATCH", body);
        const made = await call<{ id: string }>("/api/admin/training", "POST", body);
        router.push(`/admin/training/${made.id}`);
      }}
    />
  );
}
