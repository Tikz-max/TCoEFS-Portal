"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Notice, PhotoCard, Tag, type Tone } from "./ui";

export type CatalogueItem = {
  href: string;
  image: string;
  kicker?: string;
  title: string;
  text?: string;
  tag?: { label: string; tone: Tone };
  facts?: Array<{ label: string; value: string }>;
  cta: string;
  /** Extra words the search should match. */
  keywords?: string;
  /** Value under each filter, by filter name. */
  filters?: Record<string, string>;
};

/** Searchable list of programmes or courses. A filter shows only when it has two or more choices. */
export function Catalogue({ items, noun, filters = [] }: { items: CatalogueItem[]; noun: [one: string, many: string]; filters?: string[] }) {
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<Record<string, string>>({});

  const options = useMemo(
    () =>
      filters
        .map((name) => ({ name, values: [...new Set(items.map((i) => i.filters?.[name]).filter((v): v is string => Boolean(v)))].sort() }))
        .filter((f) => f.values.length > 1),
    [filters, items],
  );

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((item) => {
    if (options.some((o) => chosen[o.name] && item.filters?.[o.name] !== chosen[o.name])) return false;
    const text = [item.title, item.kicker, item.text, item.keywords].join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
  const filtered = words.length > 0 || Object.values(chosen).some(Boolean);
  const reset = () => {
    setQuery("");
    setChosen({});
  };

  return (
    <>
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end">
        <label className="field-label flex-1">
          Search {noun[1]}
          <span className="relative block">
            <Search aria-hidden="true" className="absolute left-3.5 top-[1.45rem] size-[1.125rem] text-stone" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="field min-h-12 pl-11! font-normal" />
          </span>
        </label>
        {options.map((o) => (
          <label key={o.name} className="field-label md:w-56">
            {o.name}
            <select value={chosen[o.name] ?? ""} onChange={(e) => setChosen((c) => ({ ...c, [o.name]: e.target.value }))} className="field min-h-12 font-normal">
              <option value="">All</option>
              {o.values.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <div className="flex min-h-14 items-center justify-between gap-4 text-[0.9375rem] text-stone">
        <p aria-live="polite">
          {shown.length} {shown.length === 1 ? noun[0] : noun[1]}
        </p>
        {filtered && (
          <button type="button" onClick={reset} className="min-h-11 cursor-pointer font-bold text-leaf underline underline-offset-4">
            Show all
          </button>
        )}
      </div>

      {shown.length > 0 ? (
        <ul className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(({ tag, keywords: _k, filters: _f, ...card }) => (
            <PhotoCard key={card.href} {...card} tag={tag && <Tag tone={tag.tone}>{tag.label}</Tag>} />
          ))}
        </ul>
      ) : (
        <Notice title={`No ${noun[1]} match`}>Try fewer words, or show all {noun[1]}.</Notice>
      )}
    </>
  );
}
