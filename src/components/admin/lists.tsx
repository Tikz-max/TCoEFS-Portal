import Link from "next/link";
import type { ReactNode } from "react";
import { Search } from "lucide-react";

/** Status filter and search for a staff list. Works from the address, so a filtered list can be bookmarked. */
export function ListFilter({ path, options, status, search, placeholder }: { path: string; options: Array<[value: string, label: string]>; status: string; search: string; placeholder: string }) {
  return (
    <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <nav aria-label="Filter by status" className="-mx-1 flex flex-wrap gap-1.5 px-1">
        {options.map(([value, label]) => {
          const here = value === status;
          const query = new URLSearchParams({ ...(value !== "all" ? { status: value } : {}), ...(search ? { search } : {}) }).toString();
          return (
            <Link key={value} href={query ? `${path}?${query}` : path} aria-current={here ? "true" : undefined} className={`inline-flex min-h-10 items-center rounded-full px-4 text-[0.9375rem] font-semibold ${here ? "bg-forest text-white" : "bg-white text-stone ring-1 ring-line ring-inset hover:text-leaf"}`}>
              {label}
            </Link>
          );
        })}
      </nav>
      <form action={path} role="search" className="relative lg:w-80">
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <label htmlFor="list-search" className="sr-only">
          Search
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-stone" />
        <input id="list-search" type="search" name="search" defaultValue={search} placeholder={placeholder} className="field min-h-11 pl-10!" />
      </form>
    </div>
  );
}

/** One record in a staff list. Stacks on phones. */
export function RecordRow({ title, href, lines, tag, actions }: { title: string; href?: string; lines: Array<ReactNode>; tag?: ReactNode; actions?: ReactNode }) {
  return (
    <li className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:gap-6">
      <div className="min-w-0 flex-1">
        <p className="text-[1.0625rem] font-bold text-forest [overflow-wrap:anywhere]">
          {href ? (
            <Link href={href} className="hover:text-pine hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        {lines.filter(Boolean).map((l, i) => (
          <p key={i} className="mt-0.5 text-[0.9375rem] text-stone [overflow-wrap:anywhere]">
            {l}
          </p>
        ))}
      </div>
      {tag && <div className="shrink-0 lg:w-44">{tag}</div>}
      {actions && <div className="flex shrink-0 flex-wrap gap-2 lg:justify-end">{actions}</div>}
    </li>
  );
}

export function RecordList({ children, empty }: { children: ReactNode[]; empty: string }) {
  if (children.length === 0) return <p className="rounded-[8px] border border-line bg-white px-6 py-12 text-center text-stone">{empty}</p>;
  return <ul className="divide-y divide-line rounded-[8px] border border-line bg-white px-5 sm:px-6">{children}</ul>;
}

export function Pages({ path, page, total, perPage, query }: { path: string; page: number; total: number; perPage: number; query: Record<string, string> }) {
  const last = Math.ceil(total / perPage);
  if (last < 2) return null;
  const link = (n: number) => `${path}?${new URLSearchParams({ ...query, page: String(n) })}`;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-5">
      {page > 1 && (
        <Link href={link(page - 1)} className="inline-flex min-h-11 items-center font-bold text-leaf underline underline-offset-4">
          Previous
        </Link>
      )}
      <span className="text-stone">
        Page {page} of {last}
      </span>
      {page < last && (
        <Link href={link(page + 1)} className="inline-flex min-h-11 items-center font-bold text-leaf underline underline-offset-4">
          Next
        </Link>
      )}
    </nav>
  );
}

export const shortDate = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(iso)) : "");
export const money = (n: number | string | null) => `₦${Number(n ?? 0).toLocaleString("en-NG")}`;

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="mb-3 inline-flex min-h-10 items-center font-bold text-leaf underline underline-offset-4 hover:text-pine">
      {children}
    </Link>
  );
}
