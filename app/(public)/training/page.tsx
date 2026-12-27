import type { Metadata } from "next";
import { Catalogue } from "@/components/site/Catalogue";
import { Notice, PageHero, type Tone } from "@/components/site/ui";
import { getPublicTrainingCatalogue } from "@/features/training/catalogue";
import { upcoming } from "@/lib/dates";
import { coursePhoto } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Training courses",
  description: "Practical short courses in farming, food processing and livestock at the TETFund Centre of Excellence in Food Security, University of Jos.",
};
/** Read when visited, so a database outage cannot block a deployment. */
export const dynamic = "force-dynamic";

const TONE: Record<string, Tone> = { Open: "green", "Closing Soon": "amber", "In Progress": "blue", Completed: "grey" };

export default async function TrainingPage() {
  const rows = await getPublicTrainingCatalogue();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Training" }]}
        title="Training courses"
        lede="Hands-on courses in farming, food processing and livestock. Register and pay online, then find your schedule, materials and certificate in your account."
        image="/images/field/postharvest-certificates.webp"
        imageAlt="Participants holding their certificates after the post-harvest course"
        imagePosition="50% 60%"
      />
      <section className="py-12 sm:py-16">
        <div className="shell">
          {rows.length === 0 ? (
            <Notice title="No courses are listed at the moment">New courses appear here when registration opens.</Notice>
          ) : (
            <Catalogue
              noun={["course", "courses"]}
              filters={["Subject", "Mode"]}
              items={rows.map((r) => ({
                href: `/training/${r.slug}`,
                image: coursePhoto(`${r.title} ${r.category}`),
                kicker: r.category,
                title: r.title,
                tag: { label: r.status, tone: TONE[r.status] ?? "grey" },
                facts: [
                  { label: "Dates", value: r.status === "Completed" ? r.dates : upcoming(r.dates) },
                  { label: "Mode", value: r.mode },
                  { label: "Fee", value: r.fee },
                ],
                cta: "View course",
                filters: { Subject: r.category, Mode: r.mode },
              }))}
            />
          )}
        </div>
      </section>
    </>
  );
}
