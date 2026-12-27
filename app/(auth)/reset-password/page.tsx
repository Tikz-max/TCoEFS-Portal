import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/PasswordForms";

// The address carries a one-time token, so it must not travel in a Referer header.
export const metadata: Metadata = { title: "Set a new password", referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams;
  return <ResetPasswordForm token={typeof token_hash === "string" ? token_hash : ""} />;
}
