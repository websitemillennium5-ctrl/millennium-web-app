"use client";

import { Printer } from "lucide-react";

/** Opens the browser's print dialog for the current page. */
export function PrintButton({ children = "Print" }: { children?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-ink-soft"
    >
      <Printer className="size-4" strokeWidth={1.75} />
      {children}
    </button>
  );
}
