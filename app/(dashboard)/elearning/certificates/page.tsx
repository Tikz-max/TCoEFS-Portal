import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CertificateCard } from "@/components/portal/CertificateCard";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead } from "@/components/portal/ui";
import { listOwnCertificates } from "@/features/certificates";

export const metadata: Metadata = { title: "My certificates" };

export default async function CertificatesPage() {
  let certificates;
  try {
    certificates = await listOwnCertificates();
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/elearning/certificates");
    throw error;
  }

  return (
    <Page>
      <PageHead title="My certificates">Share the proof page with an employer to show a certificate is genuine.</PageHead>
      {certificates.length === 0 ? (
        <EmptyPanel title="No certificates yet" action={{ label: "Go to my courses", href: "/elearning/dashboard" }}>
          Finish every module and pass every quiz in a course, and your certificate appears here.
        </EmptyPanel>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {certificates.map((c) => (
            <CertificateCard key={c.id} title={c.courseName} number={c.certificate_number} issuedAt={c.issued_at} />
          ))}
        </div>
      )}
    </Page>
  );
}
