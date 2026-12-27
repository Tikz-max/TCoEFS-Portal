import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { EmptyPanel } from "@/components/portal/EmptyPanel";
import { Page, PageHead, Panel, WithAside } from "@/components/portal/ui";
import { pill } from "@/components/site/ui";
import { TrainingSwitcher } from "@/components/training/workspace-ui";
import { getTrainingWorkspaceSnapshot, type TrainingMaterialItem } from "@/features/training/workspace";

export const metadata: Metadata = { title: "Training materials" };

function size(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function group(materials: TrainingMaterialItem[]): Array<[string, TrainingMaterialItem[]]> {
  const groups = new Map<string, TrainingMaterialItem[]>([["Before the course", []]]);
  const after: TrainingMaterialItem[] = [];
  for (const m of materials) {
    if (m.phase === "post_training") after.push(m);
    else {
      const key = m.phase === "pre_training" ? "Before the course" : m.sessionLabel || "Sessions";
      groups.set(key, [...(groups.get(key) ?? []), m]);
    }
  }
  return [...groups, ["After the course", after] as [string, TrainingMaterialItem[]]].filter(([, items]) => items.length > 0);
}

export default async function TrainingMaterialsPage({ searchParams }: { searchParams: Promise<{ registration?: string; type?: string }> }) {
  const { registration, type } = await searchParams;
  let workspace;
  try {
    workspace = await getTrainingWorkspaceSnapshot({ registrationId: registration || null, materialType: type || null });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") redirect("/login?redirect=/training/materials");
    throw error;
  }
  const { current, registrations, materials, filterCounts } = workspace;
  const query = current ? `registration=${encodeURIComponent(current.applicationId)}` : "";
  const types = Object.keys(filterCounts).sort();

  return (
    <Page>
      <PageHead
        title="Materials"
        actions={
          materials.length > 0 && (
            <a href={`/api/training/materials/download-all?${query}`} className={pill.solid}>
              <Download aria-hidden="true" className="size-4" /> Download all
            </a>
          )
        }
      >
        {current?.title}
      </PageHead>
      {!current ? (
        <EmptyPanel title="No course to show" action={{ label: "See training courses", href: "/training" }}>
          Course materials appear here once you have registered.
        </EmptyPanel>
      ) : (
        <WithAside aside={<TrainingSwitcher registrations={registrations} currentId={current.applicationId} basePath="/training/materials" />}>
          {types.length > 1 && (
            <nav aria-label="Type of material" className="flex flex-wrap gap-2">
              {["", ...types].map((t) => {
                const here = (type ?? "") === t;
                return (
                  <Link
                    key={t || "all"}
                    href={`/training/materials?${query}${t ? `&type=${encodeURIComponent(t)}` : ""}`}
                    aria-current={here ? "true" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[0.9375rem] font-semibold ${here ? "border-leaf bg-leaf text-white" : "border-line bg-white text-leaf hover:bg-mist"}`}
                  >
                    {t || "All"}
                  </Link>
                );
              })}
            </nav>
          )}
          {materials.length === 0 ? (
            <EmptyPanel title="No materials yet">Slides, handouts and other files appear here when the coordinator publishes them.</EmptyPanel>
          ) : (
            group(materials).map(([label, items]) => (
              <Panel key={label} title={label}>
                <ul className="divide-y divide-line border-t border-line">
                  {items.map((m) => (
                    <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                      <div className="min-w-0 flex-1 basis-60">
                        <p className="font-bold text-ink [overflow-wrap:anywhere]">{m.title}</p>
                        {m.description && <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-stone">{m.description}</p>}
                        <p className="mt-0.5 text-[0.875rem] text-stone">
                          {m.materialType}, {size(m.fileSizeBytes)}
                        </p>
                      </div>
                      <a href={`/api/training/materials/${m.id}/download?${query}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-leaf px-5 text-[0.875rem] font-bold text-leaf hover:bg-leaf hover:text-white">
                        <Download aria-hidden="true" className="size-4" /> Download
                        <span className="sr-only"> {m.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))
          )}
        </WithAside>
      )}
    </Page>
  );
}
