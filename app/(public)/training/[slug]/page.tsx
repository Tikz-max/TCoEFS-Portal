import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApplyPanel, Block } from "@/components/site/ApplyPanel";
import { CheckList, PageHero } from "@/components/site/ui";
import { getPublicTrainingDetailBySlug } from "@/features/training/catalogue";
import { upcoming } from "@/lib/dates";
import { coursePhoto } from "@/lib/photos";

/** Read when visited, so a database outage cannot block a deployment. */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
const load = cache(getPublicTrainingDetailBySlug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await load((await params).slug);
  return t ? { title: t.title, description: t.overview.slice(0, 155) } : {};
}

export default async function TrainingDetailPage({ params }: Props) {
  const training = await load((await params).slug);
  if (!training) notFound();

  const registerPath = `/training/register/1?programme=${encodeURIComponent(training.slug)}`;
  const closed = training.statusLabel === "Completed" || training.statusLabel === "In Progress";

  return (
    <>
      <PageHero
        crumbs={[{ label: "Training", href: "/training" }, { label: training.breadcrumbLabel }]}
        title={training.title}
        image={coursePhoto(`${training.title} ${training.categoryLabel}`)}
        meta={[training.categoryLabel, ...training.keyDetails.filter((k) => k.label !== "Venue").map((k) => k.value)]}
      />
      <div className="shell grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16">
        <div className="min-w-0 space-y-9">
          <Block title="About the course">
            <p className="whitespace-pre-line text-[1.0625rem] leading-relaxed text-stone">{training.overview}</p>
          </Block>
          <Block title="What you will learn to do">
            <CheckList items={training.outcomes} />
          </Block>
          <Block title="Who it is for">
            <ul className="flex flex-wrap gap-2">
              {training.audience.map((a) => (
                <li key={a} className="rounded-full bg-cloud px-4 py-1.5 text-[0.9375rem] font-semibold text-forest">
                  {a}
                </li>
              ))}
            </ul>
          </Block>
        </div>
        <ApplyPanel
          title={training.statusLabel}
          rows={[
            ...(training.feeType === "tiered" && training.feeTiers.length > 0
              ? training.feeTiers.map((t) => ({ label: t.label, value: t.amount }))
              : [{ label: "Fee", value: <>{training.fee} <span className="block text-[0.875rem] font-normal text-stone">{training.feeSubLabel}</span></> }]),
            ...training.registrationDetails.map((r) => ({
              label: r.label === "Paid Seats" ? "Places" : r.label === "Registration Deadline" ? "Register by" : r.label,
              value: r.label === "Paid Seats" ? r.value.replace("paid", "taken").replace("filled", "taken") : closed ? r.value : upcoming(r.value),
            })),
          ]}
          primary={closed ? undefined : { label: "Register for this course", href: registerPath }}
          signInHref={closed ? undefined : `/login?redirect=${encodeURIComponent(registerPath)}`}
          note={closed ? "Registration for this course has closed." : "Your place is confirmed once your payment has been checked."}
          email={training.contactEmail}
          phone={/x/i.test(training.contactPhone) ? undefined : training.contactPhone /* some rows still hold "803 XXX XXXX" */}
        />
      </div>
    </>
  );
}
