import type { ReactNode } from "react";

/** Honest placeholder for sections that are not built yet, so navigation links never 404. */
export function ComingSoon({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-10 sm:px-8">
      <h1 className="text-h1 text-content-brand">{title}</h1>
      <p className="text-body text-content-secondary">This section isn&apos;t available yet. It is part of the VIT Carpool preview.</p>
      {children}
    </main>
  );
}
