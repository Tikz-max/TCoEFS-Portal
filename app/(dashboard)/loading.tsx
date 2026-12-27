import { Page } from "@/components/portal/ui";

/** The shape of a page while its data loads. The menu stays in place. */
export default function Loading() {
  const bar = "rounded-[6px] bg-line/70";
  return (
    <Page>
      <p role="status" className="sr-only">
        Loading
      </p>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className={`h-9 w-64 max-w-full ${bar}`} />
        <div className={`mt-4 h-5 w-96 max-w-full ${bar}`} />
        <div className="mt-9 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="h-80 rounded-[8px] border border-line bg-white" />
          <div className="h-52 rounded-[8px] border border-line bg-white" />
        </div>
      </div>
    </Page>
  );
}
