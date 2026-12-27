import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApplyPanel, Block } from "@/components/site/ApplyPanel";
import { CheckList, PageHero } from "@/components/site/ui";
import { getPublicPostgraduateProgrammeBySlug } from "@/features/postgraduate/catalogue";
import { isPast, upcoming } from "@/lib/dates";
import { programmePhoto } from "@/lib/photos";

export const revalidate = 60;

type Props = { params: Promise<{ programme: string }> };
const load = cache(getPublicPostgraduateProgrammeBySlug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const prog = await load((await params).programme);
  return prog ? { title: prog.title, description: prog.overview.slice(0, 155) } : {};
}

export default async function ProgrammePage({ params }: Props) {
  const prog = await load((await params).programme);
  if (!prog) notFound();

  const beginPath = `/applicant/application/1?begin=1&programme=${encodeURIComponent(prog.slug)}`;
  const datesPassed = isPast(prog.deadline);
  const aims = prog.programmeObjectives.length > 0 ? prog.programmeObjectives : prog.outcomes;
  const length = [prog.pgdDuration && { label: "PGD", value: prog.pgdDuration }, prog.mscDuration && { label: "Master's", value: prog.mscDuration }].filter(
    (r): r is { label: string; value: string } => Boolean(r),
  );
  const freeFee = /^\D*0+(\.0+)?$/.test(prog.fee);

  return (
    <>
      <PageHero
        crumbs={[{ label: "Postgraduate", href: "/postgraduate" }, { label: prog.title }]}
        title={prog.title}
        image={programmePhoto(prog.title)}
        meta={prog.qualifications}
      />
      <div className="shell grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16">
        <div className="min-w-0 space-y-9">
          <Block title="About the programme">
            <p className="text-[1.0625rem] leading-relaxed text-stone">{prog.overview}</p>
          </Block>
          {aims.length > 0 && (
            <Block title="What you will learn to do">
              <CheckList items={aims} />
            </Block>
          )}
          {prog.coreModules.length > 0 && (
            <Block title="Core modules">
              <ol className="divide-y divide-line border-y border-line">
                {prog.coreModules.map((m, i) => (
                  <li key={m} className="flex gap-4 py-3">
                    <span className="w-6 shrink-0 font-bold text-pine">{i + 1}</span>
                    {m}
                  </li>
                ))}
              </ol>
            </Block>
          )}
          <Block title="Entry requirements">
            <p className="leading-relaxed text-stone">{prog.eligibility}</p>
            {prog.pgdAdmissionRequirements && (
              <>
                <h3 className="mt-5 font-bold text-ink">For the Postgraduate Diploma</h3>
                <p className="mt-1 leading-relaxed text-stone">{prog.pgdAdmissionRequirements}</p>
              </>
            )}
            {prog.mscAdmissionRequirements && (
              <>
                <h3 className="mt-5 font-bold text-ink">For the master&apos;s degree</h3>
                <p className="mt-1 leading-relaxed text-stone">{prog.mscAdmissionRequirements}</p>
              </>
            )}
            {prog.registrationInfo && <p className="mt-5 rounded-[6px] bg-mist px-5 py-4 text-[0.9375rem] leading-relaxed text-stone">{prog.registrationInfo}</p>}
          </Block>
          {prog.documents.length > 0 && (
            <Block title="Documents to prepare">
              <CheckList items={prog.documents} />
            </Block>
          )}
          {prog.careerOutcomes.length > 0 && (
            <Block title="Where it can lead">
              <CheckList items={prog.careerOutcomes} />
            </Block>
          )}
        </div>
        <ApplyPanel
          title="Key facts"
          rows={[
            { label: "Code", value: prog.code },
            { label: "Apply by", value: upcoming(prog.deadline) },
            { label: "Starts", value: datesPassed ? "Next date to be announced" : prog.startDate },
            { label: "Study", value: prog.mode },
            ...(length.length > 0 ? length : [{ label: "Length", value: prog.duration }]),
            { label: "Application fee", value: freeFee ? "Shown at the payment step" : prog.fee },
            ...(prog.awardingBody ? [{ label: "Awarded by", value: prog.awardingBody }] : []),
          ]}
          primary={{ label: "Start application", href: beginPath }}
          signInHref={`/login?redirect=${encodeURIComponent(beginPath)}`}
          note="Applications are reviewed once all documents are in and the fee has been confirmed."
        />
      </div>
    </>
  );
}
