import type { ComponentProps } from "react";

export type RideStatus = "open" | "few-seats" | "full" | "completed";

const config: Record<RideStatus, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-surface-accent-subtle text-content-accent" },
  "few-seats": { label: "Few Seats", className: "bg-status-warning-bg text-status-warning-text" },
  full: { label: "Full", className: "bg-status-danger-bg text-status-danger-text" },
  completed: { label: "Completed", className: "bg-surface-muted text-content-secondary" },
};

export type StatusBadgeProps = Omit<ComponentProps<"span">, "children"> & {
  status: RideStatus;
  /** Override the default visible label. Status is always conveyed as text, never color alone. */
  label?: string;
};

export function StatusBadge({ status, label, className, ...props }: StatusBadgeProps) {
  const { label: defaultLabel, className: tone } = config[status];
  return (
    <span
      className={["inline-flex items-center rounded-vit-full px-3 py-1 text-label-sm", tone, className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {label ?? defaultLabel}
    </span>
  );
}
