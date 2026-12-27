import type { Metadata } from "next";
import { RegisterForm, type Track } from "@/components/auth/RegisterForm";
import { safeInternalPath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ redirect?: string; for?: string }> }) {
  const q = await searchParams;
  const redirect = safeInternalPath(q.redirect);
  const from = q.for ?? redirect?.split("/")[1];
  const track: Track = from === "training" || from === "elearning" ? from : "postgraduate";
  return <RegisterForm redirect={redirect} initialTrack={track} />;
}
