import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check, ChevronRight } from "lucide-react";

/** Title with its key words in bold: "How to *apply*". */
export function CapsTitle({ text }: { text: string }) {
  if (!text.includes("*")) return <strong>{text}</strong>;
  return (
    <>
      {text
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .map((part, i) => (part.startsWith("*") ? <strong key={i}>{part.slice(1, -1)}</strong> : <span key={i}>{part}</span>))}
    </>
  );
}

const PILL =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-8 py-2.5 text-center text-[0.9375rem] font-bold leading-tight transition-colors active:scale-[.985] disabled:cursor-not-allowed disabled:opacity-60";

export const pill = {
  solid: `${PILL} bg-leaf text-white hover:bg-pine`,
  outline: `${PILL} border-2 border-leaf bg-white text-leaf hover:bg-leaf hover:text-white`,
  white: `${PILL} bg-white text-leaf hover:bg-mist`,
  outlineWhite: `${PILL} border-2 border-white/80 text-white hover:bg-white hover:text-leaf`,
};

export function PillLink({ href, variant = "solid", className = "", children }: { href: string; variant?: keyof typeof pill; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${pill[variant]} ${className}`}>
      {children}
    </Link>
  );
}

type Crumb = { label: string; href?: string };

/**
 * Opening of every inner page, as on the main site: breadcrumb, then a
 * photograph in a card with the title over a deep green fade. Without a
 * photograph the card is deep green.
 */
export function PageHero({
  crumbs,
  title,
  lede,
  image,
  imageAlt = "",
  imagePosition = "center",
  meta,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  lede?: string;
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  meta?: string[];
  children?: ReactNode;
}) {
  return (
    <section className="bg-white pt-4 sm:pt-6">
      <div className="shell">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 pb-4 text-[0.875rem] text-stone">
          <Link href="/" className="hover:text-leaf hover:underline">
            Portal home
          </Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1.5">
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
              {c.href ? (
                <Link href={c.href} className="hover:text-leaf hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="font-semibold text-forest">
                  {c.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        <div className="relative isolate overflow-hidden rounded-[8px] bg-forest text-white">
          {image && (
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority
              sizes="(min-width: 1344px) 1248px, 100vw"
              className="-z-10 object-cover"
              style={{ objectPosition: imagePosition }}
            />
          )}
          <div className={`flex flex-col justify-end ${image ? "min-h-[min(26rem,60svh)] pt-24" : ""}`}>
            <div className={`px-6 sm:px-10 lg:px-14 ${image ? "on-photo on-photo-wide pb-10 sm:pb-12" : "pb-10 pt-10 sm:pb-12 sm:pt-12"}`}>
              <h1 className="max-w-4xl text-balance text-[clamp(1.75rem,3.8vw,2.875rem)] font-bold leading-[1.15] tracking-[-0.01em]">{title}</h1>
              {lede && <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-white/85 sm:text-[1.1875rem]">{lede}</p>}
              {meta && meta.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {meta.map((m) => (
                    <li key={m} className="rounded-full border-2 border-white/70 px-4 py-1.5 text-[0.8125rem] font-bold">
                      {m}
                    </li>
                  ))}
                </ul>
              )}
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const TONES = {
  green: "bg-[#dcf2e4] text-[#14613a]",
  amber: "bg-[#fbf0d4] text-[#865a05]",
  blue: "bg-[#e3eef7] text-[#1d4f7c]",
  red: "bg-[#fde8e8] text-[#991b1b]",
  grey: "bg-cloud text-stone",
};
export type Tone = keyof typeof TONES;

export function Tag({ tone = "green", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-[0.8125rem] font-bold leading-tight ${TONES[tone]}`}>{children}</span>;
}

/** Ruled label and value rows: dates, fees, mode. */
export function Facts({ rows }: { rows: Array<{ label: string; value: ReactNode }> }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[minmax(6.5rem,2fr)_3fr] gap-4 py-3 text-[0.9375rem]">
          <dt className="text-stone">{r.label}</dt>
          <dd className="font-semibold text-ink [overflow-wrap:anywhere]">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CheckList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-3 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed text-stone">
          <Check aria-hidden="true" className="mt-1 size-[1.125rem] shrink-0 text-pine" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Course or programme card: photograph, title, facts, whole card is the link. */
export function PhotoCard({
  href,
  image,
  kicker,
  title,
  text,
  tag,
  facts,
  cta,
}: {
  href: string;
  image: string;
  kicker?: string;
  title: string;
  text?: string;
  tag?: ReactNode;
  facts?: Array<{ label: string; value: string }>;
  cta: string;
}) {
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-[8px] border border-line bg-white transition-shadow duration-200 hover:shadow-[0_20px_40px_-24px_rgb(12_31_22_/_0.35)]">
      <div className="relative aspect-[16/9] overflow-hidden bg-mist">
        <Image src={image} alt="" fill sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {kicker && <p className="text-[0.8125rem] font-semibold text-stone">{kicker}</p>}
          {tag}
        </div>
        <h3 className="mt-2 text-[1.1875rem] font-bold leading-snug text-forest">
          <Link href={href} className="after:absolute after:inset-0 group-hover:text-pine">
            {title}
          </Link>
        </h3>
        {text && <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-stone">{text}</p>}
        {facts && (
          <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-[0.875rem]">
            {facts.map((f) => (
              <div key={f.label} className="flex gap-2">
                <dt className="w-[4.75rem] shrink-0 text-stone">{f.label}</dt>
                <dd className="font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[0.9375rem] font-bold text-leaf">
          {cta}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </li>
  );
}

/** Shown in place of a list that is empty or could not be loaded. */
export function Notice({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-[8px] border border-line bg-mist px-6 py-10 text-center">
      <p className="text-[1.125rem] font-bold text-forest">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-xl text-stone">{children}</div>}
    </div>
  );
}
