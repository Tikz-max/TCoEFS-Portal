"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CircleHelp, Compass, LogOut, Menu, X } from "lucide-react";
import { Brand } from "@/components/site/Brand";
import { signOut } from "@/features/auth";
import { currentItem, navFor } from "./nav";

type User = { name: string; role: string; roleLabel: string };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** Frame of every signed-in page: white bar on top, menu at the side, or in a drawer on small screens. */
export function PortalShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const groups = navFor(user.role);
  const current = currentItem(groups, pathname);
  useEffect(() => drawer.current?.close(), [pathname]);

  const row = "flex min-h-11 w-full items-center gap-3 rounded-[6px] px-3 text-[0.9375rem] font-medium transition-colors";
  const menu = (
    <div className="flex min-h-full flex-col px-4 py-5">
      <nav aria-label="Portal" className="space-y-6">
        {groups.map((g) => (
          <div key={g.label}>
            <h2 className="px-3 pb-1.5 text-[0.8125rem] font-semibold text-stone">{g.label}</h2>
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const here = item === current;
                return (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => drawer.current?.close()} aria-current={here ? "page" : undefined} className={`${row} ${here ? "bg-leaf font-semibold text-white" : "text-ink hover:bg-mist"}`}>
                      <item.icon aria-hidden="true" className={`size-[1.125rem] shrink-0 ${here ? "text-lime" : "text-pine"}`} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-auto pt-6">
        <div className="border-t border-line pt-4">
          <Link href="/" className={`${row} text-stone hover:bg-mist`}>
            <Compass aria-hidden="true" className="size-[1.125rem]" /> Browse the portal
          </Link>
          <Link href="/help" className={`${row} text-stone hover:bg-mist`}>
            <CircleHelp aria-hidden="true" className="size-[1.125rem]" /> Help
          </Link>
          <form action={signOut}>
            <button type="submit" className={`${row} cursor-pointer text-stone hover:bg-mist`}>
              <LogOut aria-hidden="true" className="size-[1.125rem]" /> Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-mist">
      <a href="#main" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-2 focus-visible:z-[60] focus-visible:rounded focus-visible:bg-pine focus-visible:px-4 focus-visible:py-2 focus-visible:text-white">
        Skip to main content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="flex h-[4.75rem] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button type="button" aria-label="Open menu" onClick={() => drawer.current?.showModal()} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-ink/15 hover:bg-mist lg:hidden">
              <Menu aria-hidden="true" className="size-5" />
            </button>
            <Brand />
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-[16rem] truncate text-[0.9375rem] font-semibold leading-tight text-ink">{user.name}</p>
              <p className="text-[0.8125rem] text-stone">{user.roleLabel}</p>
            </div>
            <span aria-hidden="true" className="hidden size-10 place-items-center rounded-full bg-forest text-[0.875rem] font-bold text-white min-[400px]:grid">
              {initials(user.name)}
            </span>
          </div>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="sticky top-[4.75rem] hidden h-[calc(100dvh-4.75rem)] overflow-y-auto border-r border-line bg-white lg:block">{menu}</div>
        <main id="main" className="min-w-0">
          {children}
        </main>
      </div>

      <dialog ref={drawer} aria-label="Portal menu" onClick={(e) => e.target === drawer.current && drawer.current?.close()} className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(20rem,88vw)] max-w-none overflow-y-auto bg-white text-ink backdrop:bg-ink/50 lg:hidden">
        <div className="flex min-h-full flex-col">
          <div className="flex h-[4.75rem] shrink-0 items-center justify-between gap-3 border-b border-line pl-7 pr-4">
            <div className="min-w-0">
              <p className="truncate font-semibold leading-tight">{user.name}</p>
              <p className="text-[0.8125rem] text-stone">{user.roleLabel}</p>
            </div>
            <button type="button" aria-label="Close menu" onClick={() => drawer.current?.close()} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-ink/15">
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <div className="flex-1">{menu}</div>
        </div>
      </dialog>
    </div>
  );
}
