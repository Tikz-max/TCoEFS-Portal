import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
import { PageHero } from "@/components/site/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to, call or visit the TETFund Centre of Excellence in Food Security, University of Jos.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Contact" }]} title="Contact the Centre" lede="Ask about an application, a payment, a course or your account." />
      <div className="shell grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <ContactForm />
        <aside className="space-y-7 lg:border-l lg:border-line lg:pl-10">
          {[
            { icon: Mail, label: "Email", body: <a href={`mailto:${site.email}`} className="font-semibold text-leaf underline [overflow-wrap:anywhere]">{site.email}</a> },
            { icon: Phone, label: "Phone", body: <a href={site.phoneHref} className="font-semibold text-leaf">{site.phone}</a> },
            {
              icon: MapPin,
              label: "Address",
              body: (
                <>
                  <span className="block leading-relaxed text-stone">{site.address}</span>
                  <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-9 items-center gap-1 font-semibold text-leaf hover:underline">
                    Open in Google Maps <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </a>
                </>
              ),
            },
          ].map(({ icon: Icon, label, body }) => (
            <div key={label} className="flex gap-4">
              <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-pine" />
              <div className="min-w-0">
                <h2 className="font-bold text-forest">{label}</h2>
                <div className="mt-0.5">{body}</div>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
