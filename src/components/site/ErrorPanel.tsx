"use client";

import { useEffect } from "react";
import { site } from "@/lib/site";
import { pill } from "./ui";

export function ErrorPanel({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="shell py-20 text-center">
      <h1 className="text-[1.75rem] font-bold text-forest">This page could not be loaded</h1>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-stone">
        Try again in a moment. If it keeps happening, write to{" "}
        <a href={`mailto:${site.email}`} className="font-semibold text-leaf underline">
          {site.email}
        </a>
        {error.digest ? ` and quote ${error.digest}` : ""}.
      </p>
      <button type="button" onClick={reset} className={`${pill.solid} mt-7 cursor-pointer`}>
        Try again
      </button>
    </div>
  );
}
