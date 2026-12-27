import type { ReactNode } from "react";

/** Title row of a signed-in page. */
export function PageHead({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-balance text-[1.625rem] font-bold leading-tight tracking-[-0.01em] text-forest sm:text-[1.875rem]">{title}</h1>
        {children && <p className="mt-1.5 max-w-2xl leading-relaxed text-stone">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

/** Content width and padding shared by the signed-in pages. */
export function Page({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[76rem] px-4 py-6 sm:px-6 sm:py-8 xl:px-10 ${className}`}>{children}</div>;
}

export function Panel({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[8px] border border-line bg-white p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-[1.125rem] font-bold text-forest">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-cloud">
      <div className="h-full rounded-full bg-pine transition-[width] duration-500" style={{ width: `${value}%` }} />
    </div>
  );
}

/** Main column with a side column that moves underneath on smaller screens. */
export function WithAside({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-6">{children}</div>
      <aside className="min-w-0 space-y-6">{aside}</aside>
    </div>
  );
}

/** A short message above the content it is about. */
export function Note({ title, tone = "info", children }: { title: string; tone?: "info" | "problem"; children?: ReactNode }) {
  return (
    <div className={`mb-6 rounded-[6px] px-5 py-4 leading-relaxed ${tone === "problem" ? "bg-[#fde8e8] text-[#7a1717]" : "bg-mist text-ink"}`}>
      <p className="font-bold">{title}</p>
      {children && <div className="mt-0.5">{children}</div>}
    </div>
  );
}
