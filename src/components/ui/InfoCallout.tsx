import type { ReactNode } from "react";
import { InfoIcon } from "./icons";

export type InfoCalloutProps = { title: string; children: ReactNode; className?: string };

/** Neutral informational note (not a status or error message). */
export function InfoCallout({ title, children, className }: InfoCalloutProps) {
  return (
    <div
      role="note"
      className={["flex gap-3 rounded-vit-lg border border-line-default bg-surface-primary-subtle p-4", className]
        .filter(Boolean)
        .join(" ")}
    >
      <InfoIcon className="mt-0.5 shrink-0 text-icon-accent" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-label text-content-brand">{title}</p>
        <div className="text-body-sm text-content-secondary">{children}</div>
      </div>
    </div>
  );
}
