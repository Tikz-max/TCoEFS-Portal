import Image from "next/image";
import Link from "next/link";

/** Logo and name, as in the header of the main site. */
export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" aria-label="TCoEFS Portal, University of Jos: portal home" className="flex min-w-0 items-center gap-3 sm:gap-3.5">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white p-1 shadow-[0_0_0_1px_rgb(12_31_22_/_0.1)] sm:size-12">
        <Image src="/tcoefs-logo.png" alt="" width={104} height={90} priority className="h-auto w-full" />
      </span>
      <span aria-hidden="true" className={`hidden h-10 w-px sm:block ${light ? "bg-white/25" : "bg-ink/15"}`} />
      <span className="flex min-w-0 flex-col">
        <span className={`max-w-[11rem] text-[0.8125rem] font-semibold leading-[1.22] sm:max-w-none sm:text-[0.9375rem] ${light ? "text-white" : "text-forest"}`}>
          TETFund Centre of Excellence
          <br className="hidden sm:inline" /> in Food Security (TCoEFS)
        </span>
        {!compact && (
          <span className={`mt-1 hidden text-[0.75rem] leading-none sm:block ${light ? "text-white/70" : "text-stone"}`}>University of Jos · Portal</span>
        )}
      </span>
    </Link>
  );
}
