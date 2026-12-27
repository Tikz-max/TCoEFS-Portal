import type { Metadata } from "next";
import { Catalogue } from "@/components/site/Catalogue";
import { Notice, PageHero } from "@/components/site/ui";
import { getPublicPostgraduateCatalogue } from "@/features/postgraduate/catalogue";
import { upcoming } from "@/lib/dates";
import { programmePhoto } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Postgraduate programmes",
  description: "Postgraduate programmes at the TETFund Centre of Excellence in Food Security, University of Jos. Read the requirements and apply online.",
};
/** Read when visited, so a database outage cannot block a deployment. */
export const dynamic = "force-dynamic";

export default async function PostgraduatePage() {
  const programmes = await getPublicPostgraduateCatalogue();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Postgraduate" }]}
        title="Postgraduate programmes"
        lede="Compare the programmes, check what you need, and apply online. You can save your application and return to it."
        image="/images/field/procession.webp"
        imageAlt="Academics in red gowns at a University of Jos inaugural lecture"
        imagePosition="50% 35%"
      />
      <section className="py-12 sm:py-16">
        <div className="shell">
          {programmes.length === 0 ? (
            <Notice title="No programmes are open at the moment">Look again soon, or write to the Centre to ask about the next intake.</Notice>
          ) : (
            <Catalogue
              noun={["programme", "programmes"]}
              items={programmes.map((p) => ({
                href: `/postgraduate/${p.slug}`,
                image: programmePhoto(p.title),
                kicker: p.code,
                title: p.title,
                tag: p.status === "Closing Soon" ? { label: "Closing soon", tone: "amber" } : { label: "Open", tone: "green" },
                facts: [
                  { label: "Study", value: p.mode },
                  { label: "Length", value: p.duration },
                  { label: "Application fee", value: p.fee },
                  { label: "Apply by", value: upcoming(p.deadline) },
                ],
                cta: "View programme",
              }))}
            />
          )}
        </div>
      </section>
    </>
  );
}
