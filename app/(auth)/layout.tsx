import Image from "next/image";
import Link from "next/link";
import { Brand } from "@/components/site/Brand";
import { site } from "@/lib/site";

/** Form on the left, one photograph on the right; phones get the form alone. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <div className="flex min-w-0 flex-col">
        <header className="flex h-[4.75rem] shrink-0 items-center border-b border-line px-[var(--gutter)] lg:px-10">
          <Brand />
        </header>
        <main id="main" className="flex flex-1 items-start justify-center px-[var(--gutter)] py-10 sm:items-center sm:py-14">
          <div className="w-full max-w-[29rem]">{children}</div>
        </main>
        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line px-[var(--gutter)] py-4 text-[0.875rem] text-stone lg:px-10">
          <Link href="/help" className="inline-flex min-h-9 items-center font-semibold text-leaf hover:underline">
            Help with your account
          </Link>
          <a href={`mailto:${site.email}`} className="inline-flex min-h-9 items-center hover:underline">
            {site.email}
          </a>
        </footer>
      </div>
      <div className="relative hidden bg-forest lg:block">
        <div className="sticky top-0 h-dvh">
          <Image src="/images/field/planting-team.webp" alt="Staff and students planting seedlings in a prepared field" fill priority sizes="(min-width: 1024px) 46vw, 1px" className="object-cover" />
        </div>
      </div>
    </div>
  );
}
