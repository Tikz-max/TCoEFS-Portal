"use client";

import { useState, type FormEvent } from "react";
import { buildTrainingStepHref } from "@/features/training/routes";
import { ChoiceList, Issues, StepActions, TextField, useStep, type Choice } from "./form";

const API = "/api/training/application";

export function CourseStep({ choices, initial }: { choices: Choice[]; initial: string }) {
  const [course, setCourse] = useState(initial);
  const { busy, issues, send } = useStep(API);
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void send({ action: "select_programme", programmeSlug: course }, (data) => buildTrainingStepHref(2, data?.applicationId as string | undefined));
      }}
    >
      <ChoiceList name="course" legend="Which course are you registering for?" choices={choices} value={course} onChange={setCourse} />
      <Issues issues={issues} />
      <StepActions busy={busy} disabled={!course} />
    </form>
  );
}

export function ProfileStep({ registrationId, initial }: { registrationId: string; initial: { firstName: string; lastName: string; phone: string } }) {
  const [form, setForm] = useState(initial);
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const { busy, issues, send } = useStep(API);
  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void send({ action: "save_profile", applicationId: registrationId, ...form, phone: form.phone.replace(/[\s()-]/g, "") }, () => buildTrainingStepHref(3, registrationId));
      }}
    >
      <p className="mb-5 text-stone">Your name is printed on your certificate as you write it here.</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="firstName" label="First name" value={form.firstName} onChange={set("firstName")} issues={issues} autoComplete="given-name" required />
        <TextField name="lastName" label="Last name" value={form.lastName} onChange={set("lastName")} issues={issues} autoComplete="family-name" required />
        <TextField name="phone" label="Phone number" value={form.phone} onChange={set("phone")} issues={issues} hint="For example 08031234567" type="tel" inputMode="tel" autoComplete="tel" required />
      </div>
      <Issues issues={issues} fields={["firstName", "lastName", "phone"]} />
      <StepActions back={buildTrainingStepHref(1, registrationId)} busy={busy} />
    </form>
  );
}

export function ItemsStep({ registrationId, items, confirmed }: { registrationId: string; items: Array<{ id: string; label: string }>; confirmed: boolean }) {
  const [ready, setReady] = useState<string[]>(confirmed ? items.map((i) => i.id) : []);
  const { busy, issues, send } = useStep(API);
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void send({ action: "confirm_documents", applicationId: registrationId }, () => buildTrainingStepHref(4, registrationId));
      }}
    >
      <fieldset>
        <legend className="mb-3 font-bold text-forest">Tick each item you have ready</legend>
        <div className="space-y-2.5">
          {items.map((i) => (
            <label key={i.id} className="flex min-h-14 cursor-pointer items-center gap-3.5 rounded-[8px] border border-line px-4 py-3 font-semibold has-checked:border-pine has-checked:bg-mist">
              <input type="checkbox" checked={ready.includes(i.id)} onChange={(e) => setReady((r) => (e.target.checked ? [...r, i.id] : r.filter((x) => x !== i.id)))} className="size-4.5 shrink-0 accent-[#0a6b3e]" />
              {i.label}
            </label>
          ))}
        </div>
      </fieldset>
      <Issues issues={issues} />
      <StepActions back={buildTrainingStepHref(2, registrationId)} busy={busy} disabled={ready.length < items.length} />
    </form>
  );
}
