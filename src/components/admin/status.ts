import type { Tone } from "@/components/site/ui";

type Look = { label: string; tone: Tone };

export const APPLICATION_STATUS: Record<"pending" | "review" | "approved" | "rejected", Look> = {
  pending: { label: "Not finished", tone: "grey" },
  review: { label: "To decide", tone: "amber" },
  approved: { label: "Approved", tone: "green" },
  rejected: { label: "Not approved", tone: "red" },
};

export const PAYMENT_STATUS: Record<"none" | "pending" | "pending_receipt" | "pending_approval" | "successful" | "failed", Look> = {
  none: { label: "Not paid", tone: "grey" },
  pending: { label: "No receipt yet", tone: "grey" },
  pending_receipt: { label: "No receipt yet", tone: "grey" },
  pending_approval: { label: "Receipt to check", tone: "amber" },
  successful: { label: "Paid", tone: "green" },
  failed: { label: "Receipt not accepted", tone: "red" },
};

export const PROGRAMME_STATUS: Record<"draft" | "published" | "closing_soon" | "closed", Look> = {
  draft: { label: "Draft", tone: "grey" },
  published: { label: "Open", tone: "green" },
  closing_soon: { label: "Closing soon", tone: "amber" },
  closed: { label: "Closed", tone: "red" },
};

export const TRAINING_STATUS: Record<"draft" | "pending_publish" | "published" | "registration_closed" | "in_progress" | "completed" | "cancelled", Look> = {
  draft: { label: "Draft", tone: "grey" },
  published: { label: "Open", tone: "green" },
  pending_publish: { label: "Waiting to publish", tone: "amber" },
  registration_closed: { label: "Registration closed", tone: "amber" },
  in_progress: { label: "Under way", tone: "blue" },
  completed: { label: "Completed", tone: "grey" },
  cancelled: { label: "Cancelled", tone: "red" },
};

export const COURSE_STATUS: Record<"draft" | "pending_publish" | "published" | "archived", Look> = {
  draft: { label: "Draft", tone: "grey" },
  pending_publish: { label: "Waiting to publish", tone: "amber" },
  published: { label: "Published", tone: "green" },
  archived: { label: "Archived", tone: "grey" },
};
