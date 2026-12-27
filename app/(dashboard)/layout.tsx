import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My portal", robots: { index: false } };

const ROLE_LABEL: Record<string, string> = {
  participant: "Participant",
  admin: "Administrator",
  super_admin: "Administrator",
  admissions_officer: "Admissions officer",
  training_coordinator: "Training coordinator",
  e_learning_coordinator: "E-learning coordinator",
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase.from("profiles").select("first_name,last_name,role").eq("user_id", user.id).maybeSingle();
  const profile = data as { first_name: string; last_name: string; role: string } | null;
  const role = profile?.role ?? "participant";

  return (
    <PortalShell user={{ name: `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() || user.email || "Your account", role, roleLabel: ROLE_LABEL[role] ?? "Participant" }}>
      {children}
    </PortalShell>
  );
}
