import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { PageHero, PillLink } from "@/components/site/ui";
import { faq } from "@/lib/faq";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Help",
  description: "Answers about applying, paying, training, online courses and accounts on the TCoEFS portal.",
};

export default function HelpPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Help" }]} title="How can we help?" lede="Answers to common questions about applying, paying, training, online courses and your account." />
      <div className="shell grid gap-10 py-12 sm:py-16 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="Help topics" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0 lg:border-l-2 lg:border-line">
            {faq.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-[0.9375rem] font-semibold text-leaf hover:bg-mist lg:w-full lg:rounded-none lg:border-0"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-14">
          {faq.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28">
              <h2 id={`${s.id}-title`} className="text-[1.5rem] font-bold text-forest">
                {s.title}
              </h2>
              <div className="mt-4 border-t border-line">
                {s.items.map((item) => (
                  <details key={item.q} className="group border-b border-line">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1.0625rem] font-semibold text-ink hover:text-pine [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-pine transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <p className="max-w-3xl pb-6 leading-relaxed text-stone">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <section className="rounded-[8px] bg-mist p-6 sm:p-8">
            <h2 className="text-[1.25rem] font-bold text-forest">Still stuck?</h2>
            <p className="mt-2 max-w-xl leading-relaxed text-stone">
              Send the Centre a message, or call{" "}
              <a href={site.phoneHref} className="whitespace-nowrap font-semibold text-leaf">
                {site.phone}
              </a>
              . Have your application number ready if you have one.
            </p>
            <PillLink href="/contact" className="mt-5">
              Contact the Centre
            </PillLink>
          </section>
        </div>
      </div>
    </>
  );
}
