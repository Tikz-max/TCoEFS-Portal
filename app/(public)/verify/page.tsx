import type { Metadata } from "next";
import { headers } from "next/headers";
import { BadgeCheck, SearchX } from "lucide-react";
import { VerifyForm } from "@/components/site/VerifyForm";
import { Facts, Notice, PageHero } from "@/components/site/ui";
import { verifyCertificate } from "@/features/certificates";
import { site } from "@/lib/site";
import { checkRateLimit, getRateLimitKey } from "@/lib/utils/rate-limit";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Check that a TCoEFS certificate is genuine using the number printed on it.",
};

type Check = { state: "valid"; name: string; course: string; issued: string } | { state: "unknown" } | { state: "busy" } | { state: "error" };

async function check(number: string): Promise<Check> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] || "unknown";
  if (!checkRateLimit(getRateLimitKey(ip, "certificate-verify"), { windowMs: 60_000, maxRequests: 20 }).allowed) return { state: "busy" };
  try {
    const r = await verifyCertificate(number);
    if (!r.valid) return { state: "unknown" };
    return {
      state: "valid",
      name: r.holderName ?? "",
      course: r.courseName ?? "",
      issued: r.issuedAt ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Africa/Lagos" }).format(new Date(r.issuedAt)) : "",
    };
  } catch (error) {
    console.error("Certificate check failed:", error);
    return { state: "error" };
  }
}

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ number?: string | string[] }> }) {
  const raw = (await searchParams).number;
  const number = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 80) ?? "";
  const result = number ? await check(number) : null;

  return (
    <>
      <PageHero crumbs={[{ label: "Verify a certificate" }]} title="Verify a certificate" lede="Enter the number printed on a TCoEFS certificate to confirm who it was issued to, and when." />
      <section className="py-12 sm:py-16">
        <div className="shell">
          <div className="max-w-2xl">
            <VerifyForm value={number} />
            <div aria-live="polite" className="mt-10">
              {result?.state === "valid" && (
                <div className="rounded-[8px] border border-line border-t-[3px] border-t-pine p-6 sm:p-8">
                  <h2 className="mb-5 flex items-center gap-3 text-[1.375rem] font-bold text-forest">
                    <BadgeCheck aria-hidden="true" className="size-7 text-pine" />
                    This certificate is genuine
                  </h2>
                  <Facts
                    rows={[
                      { label: "Issued to", value: result.name },
                      { label: "Course", value: result.course },
                      { label: "Date issued", value: result.issued },
                      { label: "Number", value: number.toUpperCase() },
                    ]}
                  />
                </div>
              )}
              {result?.state === "unknown" && (
                <div className="rounded-[8px] border border-line p-6 sm:p-8">
                  <h2 className="flex items-center gap-3 text-[1.25rem] font-bold text-forest">
                    <SearchX aria-hidden="true" className="size-6 text-[#991b1b]" />
                    No certificate has this number
                  </h2>
                  <p className="mt-3 leading-relaxed text-stone">
                    Check the number against the certificate and try again. If it still is not found, write to{" "}
                    <a href={`mailto:${site.email}`} className="font-semibold text-leaf underline">
                      {site.email}
                    </a>{" "}
                    with a copy of the certificate.
                  </p>
                </div>
              )}
              {result?.state === "busy" && <Notice title="Too many checks at once">Wait a minute, then try again.</Notice>}
              {result?.state === "error" && <Notice title="The check could not be completed">This says nothing about the certificate. Try again in a few minutes.</Notice>}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
