import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { CapsTitle, PillLink } from "./ui";

const columns = [
  {
    title: "Study and train",
    links: [
      { label: "Postgraduate programmes", href: "/postgraduate" },
      { label: "Training courses", href: "/training" },
      { label: "E-learning", href: "/elearning" },
      { label: "Verify a certificate", href: "/verify" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/register" },
      { label: "Reset password", href: "/forgot-password" },
      { label: "Help", href: "/help" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Main website",
    links: [
      { label: "The Centre", href: `${site.url}/about` },
      { label: "Research", href: `${site.url}/programmes/research-innovation` },
      { label: "Learning hub", href: `${site.url}/learn` },
      { label: "News", href: site.blogUrl },
    ],
  },
];

export function SiteFooter() {
  const link = "inline-flex min-h-8 items-center gap-1 text-[0.9375rem] text-white/75 hover:text-white";
  return (
    <footer className="bg-forest text-white">
      <div className="border-b border-white/12">
        <div className="shell grid gap-7 py-12 sm:py-14 lg:grid-cols-12 lg:items-center">
          <h2 className="title-caps lg:col-span-7">
            <CapsTitle text="Questions about *applying or registering?*" />
          </h2>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <PillLink href="/help" variant="white">
              Read the help pages
            </PillLink>
            <PillLink href="/contact" variant="outlineWhite">
              Contact us
            </PillLink>
          </div>
        </div>
      </div>

      <div className="shell grid gap-x-8 gap-y-10 py-12 sm:grid-cols-3 sm:py-14 lg:grid-cols-12">
        <div className="sm:col-span-3 lg:col-span-5">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded bg-white p-1.5">
              <Image src="/tcoefs-logo.png" alt="" width={104} height={90} className="h-auto w-full" />
            </span>
            <span className="text-[1.0625rem] font-semibold leading-tight">
              TETFund Centre of Excellence
              <br />
              in Food Security
            </span>
          </Link>
          <address className="mt-6 text-[0.9375rem] not-italic leading-relaxed text-white/75">
            {site.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <a href={`mailto:${site.email}`} className="mt-3 block text-white hover:underline">
              {site.email}
            </a>
            <a href={site.phoneHref} className="block hover:text-white">
              {site.phone}
            </a>
          </address>
        </div>
        {columns.map((col, i) => (
          <nav key={col.title} aria-label={col.title} className={i === 0 ? "lg:col-span-3" : "lg:col-span-2"}>
            <h3 className="eyebrow">{col.title}</h3>
            <ul className="mt-3 space-y-1">
              {col.links.map((l) => (
                <li key={l.href}>
                  {l.href.startsWith("http") ? (
                    <a href={l.href} className={link}>
                      {l.label} <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    </a>
                  ) : (
                    <Link href={l.href} className={link}>
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/12">
        <div className="shell flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-[0.8125rem] text-white/70">Funded by</span>
            <span className="rounded bg-white px-3 py-2">
              <Image src="/images/brand/tetfund.png" alt="Tertiary Education Trust Fund (TETFund)" width={120} height={36} className="h-7 w-auto" />
            </span>
            <span className="text-[0.8125rem] text-white/70">Hosted by</span>
            <span className="rounded bg-white px-3 py-2">
              <Image src="/images/brand/university-of-jos.png" alt="University of Jos" width={140} height={36} className="h-7 w-auto" />
            </span>
          </div>
          <p className="text-[0.8125rem] text-white/70">© {new Date().getFullYear()} TETFund Centre of Excellence in Food Security, University of Jos.</p>
        </div>
      </div>
    </footer>
  );
}
