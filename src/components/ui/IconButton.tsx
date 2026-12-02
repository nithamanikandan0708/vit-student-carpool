import type { ComponentProps } from "react";

export type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Required accessible name: icon-only buttons have no visible text. */
  label: string;
};

export function IconButton({ label, type = "button", className, children, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={[
        "inline-flex size-12 shrink-0 items-center justify-center rounded-vit-md border border-line-input bg-surface-page text-icon-default transition-colors",
        "enabled:hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed disabled:opacity-50",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
