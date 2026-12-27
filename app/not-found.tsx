import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { PillLink } from "@/components/site/ui";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell py-20 sm:py-28">
        <h1 className="text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-tight text-forest">Page not found</h1>
        <p className="mt-3 max-w-lg text-[1.0625rem] leading-relaxed text-stone">The address may have changed, or the programme or course may no longer be listed.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <PillLink href="/">Portal home</PillLink>
          <PillLink href="/postgraduate" variant="outline">
            Programmes
          </PillLink>
          <PillLink href="/training" variant="outline">
            Training
          </PillLink>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
