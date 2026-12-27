import Link from "next/link";
import { Award } from "lucide-react";
import { Facts } from "@/components/site/ui";

/** An issued certificate, with the public page that proves it. */
export function CertificateCard({ title, number, issuedAt }: { title: string; number: string; issuedAt?: string | null }) {
  return (
    <section className="rounded-[8px] border border-line border-t-[3px] border-t-wheat bg-white p-5 sm:p-6">
      <h2 className="mb-4 flex items-start gap-3 text-[1.1875rem] font-bold leading-snug text-forest">
        <Award aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-wheat-deep" />
        {title}
      </h2>
      <Facts
        rows={[
          { label: "Number", value: <span className="font-mono">{number}</span> },
          ...(issuedAt ? [{ label: "Issued", value: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Africa/Lagos" }).format(new Date(issuedAt)) }] : []),
        ]}
      />
      <Link href={`/verify?number=${encodeURIComponent(number)}`} className="mt-4 inline-flex min-h-11 items-center font-bold text-leaf underline underline-offset-4 hover:text-pine">
        Open the public proof page
      </Link>
    </section>
  );
}
