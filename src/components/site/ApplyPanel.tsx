import type { ReactNode } from "react";
import { site } from "@/lib/site";
import { Facts, PillLink } from "./ui";

/** Side panel on a programme or course page: the facts and the way in. Stays in view on wide screens. */
export function ApplyPanel({
  title,
  rows,
  primary,
  signInHref,
  note,
  children,
  email = site.email,
  phone = site.phone,
}: {
  title: string;
  rows: Array<{ label: string; value: ReactNode }>;
  primary?: { label: string; href: string };
  signInHref?: string;
  note?: string;
  children?: ReactNode;
  email?: string;
  phone?: string;
}) {
  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <div className="rounded-[8px] border border-line border-t-[3px] border-t-pine bg-white p-6 shadow-[0_20px_40px_-30px_rgb(12_31_22_/_0.4)] sm:p-7">
        <h2 className="mb-4 text-[1.1875rem] font-bold text-forest">{title}</h2>
        <Facts rows={rows} />
        {children}
        {primary && (
          <PillLink href={primary.href} className="mt-6 w-full">
            {primary.label}
          </PillLink>
        )}
        {signInHref && (
          <p className="mt-4 text-center text-[0.9375rem] text-stone">
            Have an account?{" "}
            <a href={signInHref} className="font-bold text-leaf underline underline-offset-4">
              Sign in
            </a>
          </p>
        )}
        {note && <p className="mt-5 border-t border-line pt-4 text-[0.875rem] leading-relaxed text-stone">{note}</p>}
      </div>
      <p className="mt-5 px-1 text-[0.9375rem] leading-relaxed text-stone">
        Questions? Write to{" "}
        <a href={`mailto:${email}`} className="font-semibold text-leaf underline [overflow-wrap:anywhere]">
          {email}
        </a>{" "}
        or call{" "}
        <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="whitespace-nowrap font-semibold text-leaf">
          {phone}
        </a>
        .
      </p>
    </aside>
  );
}

/** Headed block of a programme or course page. */
export function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-8 first:border-0 first:pt-0">
      <h2 className="mb-4 text-[1.375rem] font-bold leading-tight text-forest">{title}</h2>
      {children}
    </section>
  );
}
