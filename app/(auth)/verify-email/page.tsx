import type { Metadata } from "next";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";
import { safeInternalPath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Confirm your email" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ email?: string; redirect?: string }> }) {
  const q = await searchParams;
  return <VerifyEmailForm email={typeof q.email === "string" ? q.email : ""} redirect={safeInternalPath(q.redirect)} />;
}
