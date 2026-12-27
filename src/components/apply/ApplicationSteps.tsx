"use client";

import { useState, type FormEvent } from "react";
import { ChoiceList, FieldNote, Issues, StepActions, TextField, useStep, type Choice } from "./form";

const API = "/api/applicant/application";
const at = (n: number) => `/applicant/application/${n}`;

export function ProgrammeStep({ choices, initial }: { choices: Choice[]; initial: string }) {
  const [programme, setProgramme] = useState(initial);
  const { busy, issues, send } = useStep(API);
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void send({ action: "select_programme", programmeSlug: programme }, () => at(2));
      }}
    >
      <ChoiceList name="programme" legend="Which programme are you applying for?" choices={choices} value={programme} onChange={setProgramme} />
      <Issues issues={issues} />
      <StepActions busy={busy} disabled={!programme} />
    </form>
  );
}

export function DetailsStep({ initial }: { initial: { firstName: string; lastName: string; phone: string; personalStatement: string } }) {
  const [form, setForm] = useState(initial);
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const { busy, issues, send } = useStep(API);
  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void send({ action: "save_personal", ...form, phone: form.phone.replace(/[\s()-]/g, "") }, () => at(3));
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="firstName" label="First name" value={form.firstName} onChange={set("firstName")} issues={issues} autoComplete="given-name" required />
        <TextField name="lastName" label="Last name" value={form.lastName} onChange={set("lastName")} issues={issues} autoComplete="family-name" required />
        <TextField name="phone" label="Phone number" value={form.phone} onChange={set("phone")} issues={issues} hint="For example 08031234567" type="tel" inputMode="tel" autoComplete="tel" required />
      </div>
      <div className="mt-5">
        <label htmlFor="personalStatement" className="field-label">
          Personal statement
        </label>
        <textarea id="personalStatement" name="personalStatement" rows={9} value={form.personalStatement} onChange={(e) => set("personalStatement")(e.target.value)} aria-describedby="personalStatement-note" className="field resize-y" required />
        <FieldNote id="personalStatement-note" issue={issues.find((i) => i.field === "personalStatement")} hint="Say why you chose this programme, what you have studied or done so far, and what you plan to do with it." />
      </div>
      <Issues issues={issues} fields={["firstName", "lastName", "phone", "personalStatement"]} />
      <StepActions back={at(1)} busy={busy} />
    </form>
  );
}

/** Only needed when the payment was approved before the application was marked as sent. */
export function SendApplication() {
  const { busy, issues, send } = useStep(API);
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void send({ action: "submit_review" }, () => "/applicant/dashboard");
      }}
    >
      <Issues issues={issues} />
      <StepActions back="/applicant/dashboard" busy={busy} label="Send my application" />
    </form>
  );
}
