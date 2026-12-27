import type { Metadata } from "next";
import { Catalogue } from "@/components/site/Catalogue";
import { Notice, PageHero, type Tone } from "@/components/site/ui";
import { getCourseCatalogSnapshot } from "@/features/elearning/experience";
import { coursePhoto } from "@/lib/photos";

export const metadata: Metadata = {
  title: "E-learning courses",
  description: "Online courses in farming, food processing and food security from the TETFund Centre of Excellence in Food Security, University of Jos.",
};
export const dynamic = "force-dynamic";

/** Shown only once somebody has a place on the course. */
const MINE: Record<string, { label: string; tone: Tone }> = {
  active: { label: "Started", tone: "blue" },
  completed: { label: "Completed", tone: "green" },
  payment_pending: { label: "Payment being checked", tone: "amber" },
  payment_rejected: { label: "Receipt not accepted", tone: "red" },
};

export default async function ElearningPage() {
  const courses = await getCourseCatalogSnapshot();
  return (
    <>
      <PageHero
        crumbs={[{ label: "E-learning" }]}
        title="E-learning courses"
        lede="Study online at your own pace. Work through the modules, pass the quizzes and get a certificate anyone can check."
        image="/images/field/classroom.webp"
        imageAlt="Participants in a classroom session at the Centre"
      />
      <section className="py-12 sm:py-16">
        <div className="shell">
          {courses.length === 0 ? (
            <Notice title="No online courses are published yet">New courses appear here as soon as they are ready.</Notice>
          ) : (
            <Catalogue
              noun={["course", "courses"]}
              filters={["Subject", "Fee"]}
              items={courses.map((c) => ({
                href: `/elearning/${c.slug}`,
                image: coursePhoto(`${c.title} ${c.category}`),
                kicker: c.category,
                title: c.title,
                tag: MINE[c.state],
                facts: [
                  { label: "Level", value: c.level },
                  { label: "Modules", value: String(c.totalModules) },
                  { label: "Fee", value: c.pricingType === "free" ? "Free" : c.amountLabel },
                ],
                cta: "View course",
                keywords: c.description,
                filters: { Subject: c.category, Fee: c.pricingType === "free" ? "Free" : "Paid" },
              }))}
            />
          )}
        </div>
      </section>
    </>
  );
}
