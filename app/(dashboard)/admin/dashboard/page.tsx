import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { forStaff } from "@/components/admin/guard";
import { Page, PageHead } from "@/components/portal/ui";
import { getAdminWorkspaceCards } from "@/features/admin";

export const metadata: Metadata = { title: "Staff dashboard" };

export default async function AdminDashboardPage() {
  const cards = await forStaff("/admin/dashboard", getAdminWorkspaceCards);
  const waiting = cards.filter((c) => c.waiting);
  const rest = cards.filter((c) => !c.waiting);

  return (
    <Page>
      <PageHead title="Dashboard" />
      {waiting.length > 0 && (
        <section aria-labelledby="waiting">
          <h2 id="waiting" className="mb-3 text-[1.125rem] font-bold text-forest">
            Waiting for you
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {waiting.map((c) => (
              <li key={c.title}>
                <Link href={c.href} className={`flex h-full flex-col rounded-[8px] border p-5 ${c.count > 0 ? "border-forest bg-forest text-white hover:bg-leaf" : "border-line bg-white text-stone hover:bg-mist"}`}>
                  <span className={`text-[2.25rem] font-bold leading-none tabular-nums ${c.count > 0 ? "text-lime" : "text-forest"}`}>{c.count}</span>
                  <span className="mt-3 font-semibold leading-snug">{c.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="manage" className={waiting.length > 0 ? "mt-10" : ""}>
        <h2 id="manage" className="mb-3 text-[1.125rem] font-bold text-forest">
          Manage
        </h2>
        <ul className="divide-y divide-line rounded-[8px] border border-line bg-white px-5 sm:px-6">
          {rest.map((c) => (
            <li key={c.title}>
              <Link href={c.href} className="group flex min-h-16 items-center gap-4 py-3 hover:text-leaf">
                <span className="flex-1 font-bold">{c.title}</span>
                <span className="font-semibold tabular-nums text-stone">{c.count}</span>
                <ArrowRight aria-hidden="true" className="size-4 text-pine" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
