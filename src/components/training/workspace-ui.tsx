import Link from "next/link";
import { Tag, type Tone } from "@/components/site/ui";
import { Panel } from "@/components/portal/ui";
import type { ParticipantRegistrationSummary, TrainingPortalState } from "@/features/training/workspace";

const STATE: Record<TrainingPortalState, { label: string; tone: Tone }> = {
  registration_incomplete: { label: "Not finished", tone: "amber" },
  awaiting_payment: { label: "Payment needed", tone: "amber" },
  payment_under_review: { label: "Being checked", tone: "blue" },
  payment_rejected: { label: "Receipt not accepted", tone: "red" },
  registration_rejected: { label: "Not approved", tone: "red" },
  upcoming: { label: "Confirmed", tone: "green" },
  in_progress: { label: "In progress", tone: "green" },
  completed: { label: "Completed", tone: "grey" },
  completed_with_certificate: { label: "Certificate issued", tone: "green" },
};

export function StateTag({ state }: { state: TrainingPortalState }) {
  return <Tag tone={STATE[state].tone}>{STATE[state].label}</Tag>;
}

export const naira = (value: number) => (value > 0 ? new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value) : "Free");

/** Lets someone with several registrations choose which one the page is about. */
export function TrainingSwitcher({ registrations, currentId, basePath }: { registrations: ParticipantRegistrationSummary[]; currentId?: string; basePath: string }) {
  if (registrations.length < 2) return null;
  return (
    <Panel title="Your courses">
      <ul className="-mx-2 space-y-1">
        {registrations.map((r) => {
          const here = r.applicationId === currentId;
          return (
            <li key={r.applicationId}>
              <Link href={`${basePath}?registration=${encodeURIComponent(r.applicationId)}`} aria-current={here ? "true" : undefined} className={`block rounded-[6px] px-3 py-2.5 leading-snug ${here ? "bg-mist font-bold text-forest" : "font-medium hover:bg-mist"}`}>
                <span className="mb-1.5 block">{r.title}</span>
                <StateTag state={r.portalState} />
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
