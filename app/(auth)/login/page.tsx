import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { safeInternalPath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Sign in" };

type Query = { redirect?: string; pending_verification?: string; error?: string; reset?: string };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const notice =
    q.pending_verification === "1"
      ? { tone: "info" as const, text: "Your coordinator account is waiting for approval. You will get an email when it is ready." }
      : q.reset === "1"
        ? { tone: "success" as const, text: "Your password has been changed. Sign in with the new one." }
        : q.error
          ? { tone: "error" as const, text: "That link has expired or has already been used. Sign in, and we will help you confirm your email." }
          : undefined;
  return <LoginForm redirect={safeInternalPath(q.redirect)} notice={notice} />;
}
