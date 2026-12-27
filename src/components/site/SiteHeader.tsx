"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { publicNav, site } from "@/lib/site";
import { Brand } from "./Brand";

const isHere = (href: string, pathname: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Public header: green utility strip, then the white bar that stays in view. */
export function SiteHeader() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  // Only decides which label to show. The server checks the session itself,
  // and sends a signed-in visitor from /login to their own dashboard.
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    setSignedIn(/(?:^|;\s*)sb-[^=]*-auth-token/.test(document.cookie));
    menu.current?.close();
  }, [pathname]);

  const utility = "inline-flex items-center gap-1 text-white/85 transition-colors hover:text-white hover:underline underline-offset-4";
  const closeMenu = () => menu.current?.close();

  return (
    <>
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-2 focus-visible:z-[60] focus-visible:rounded focus-visible:bg-pine focus-visible:px-4 focus-visible:py-2 focus-visible:text-white"
      >
        Skip to main content
      </a>
      <div className="hidden bg-forest text-[0.8125rem] md:block">
        <div className="shell flex h-10 items-center justify-between gap-6">
          <p className="text-white/70">Applications, training and online courses</p>
          <div className="flex items-center gap-6">
            <a href={site.url} className={utility}>
              Main website <ArrowUpRight aria-hidden="true" className="size-3" />
            </a>
            <a href={`mailto:${site.email}`} className={utility}>
              {site.email}
            </a>
            <Link href="/contact" className={utility}>
              Contact
            </Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-line bg-white text-ink">
        <div className="shell flex h-[4.75rem] items-stretch justify-between gap-4">
          <div className="flex min-w-0 items-center">
            <Brand />
          </div>
          <div className="flex items-stretch gap-3 xl:gap-5">
            <nav aria-label="Primary" className="hidden items-stretch lg:flex">
              {publicNav.map((item) => {
                const here = isHere(item.href, pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={here ? "page" : undefined}
                    className={`relative flex items-center whitespace-nowrap px-2.5 text-[0.9375rem] font-medium transition-colors after:absolute after:inset-x-2.5 after:-bottom-px after:h-[3px] after:origin-bottom after:bg-pine after:transition-transform hover:text-forest xl:px-3.5 xl:after:inset-x-3.5 ${
                      here ? "text-forest after:scale-y-100" : "text-ink/80 after:scale-y-0 hover:after:scale-y-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-2">
              {signedIn ? (
                <Link href="/login" className="hidden h-10 items-center rounded-full bg-leaf px-5 text-[0.875rem] font-bold text-white hover:bg-pine sm:inline-flex">
                  My portal
                </Link>
              ) : (
                <>
                  <Link href="/login" className="hidden h-10 items-center rounded-full px-3 text-[0.875rem] font-bold text-leaf hover:underline sm:inline-flex">
                    Sign in
                  </Link>
                  <Link href="/register" className="hidden h-10 items-center rounded-full bg-leaf px-5 text-[0.875rem] font-bold text-white hover:bg-pine sm:inline-flex">
                    Create account
                  </Link>
                </>
              )}
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => menu.current?.showModal()}
                className="grid size-11 cursor-pointer place-items-center rounded-full border border-ink/15 hover:bg-mist lg:hidden"
              >
                <Menu aria-hidden="true" className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <dialog
        ref={menu}
        aria-label="Menu"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-white text-ink backdrop:bg-ink/40 lg:hidden"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex h-[4.75rem] shrink-0 items-center justify-between border-b border-line px-[var(--gutter)]">
            <p className="text-[1.0625rem] font-semibold">TCoEFS Portal</p>
            <button type="button" aria-label="Close menu" onClick={closeMenu} className="grid size-11 cursor-pointer place-items-center rounded-full border border-ink/15">
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <nav aria-label="Primary" className="flex-1 px-[var(--gutter)] py-2">
            <ul className="divide-y divide-line">
              {[{ label: "Home", href: "/" }, ...publicNav, { label: "Contact", href: "/contact" }].map((item) => {
                const here = item.href === "/" ? pathname === "/" : isHere(item.href, pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={here ? "page" : undefined}
                      className={`flex min-h-14 items-center text-[1.1875rem] font-medium ${here ? "text-pine" : ""}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 grid gap-3">
              {signedIn ? (
                <Link href="/login" onClick={closeMenu} className="flex h-12 items-center justify-center rounded-full bg-leaf font-bold text-white">
                  My portal
                </Link>
              ) : (
                <>
                  <Link href="/register" onClick={closeMenu} className="flex h-12 items-center justify-center rounded-full bg-leaf font-bold text-white">
                    Create account
                  </Link>
                  <Link href="/login" onClick={closeMenu} className="flex h-12 items-center justify-center rounded-full border-2 border-leaf font-bold text-leaf">
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </nav>
          <div className="mt-8 shrink-0 border-t border-line bg-mist px-[var(--gutter)] py-6 text-[0.9375rem] text-stone">
            <a href={site.url} className="inline-flex min-h-11 items-center gap-1 font-semibold text-leaf">
              Main website <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
            <a href={`mailto:${site.email}`} className="block min-h-9 font-medium text-ink">
              {site.email}
            </a>
            <a href={site.phoneHref} className="block min-h-9">
              {site.phone}
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
