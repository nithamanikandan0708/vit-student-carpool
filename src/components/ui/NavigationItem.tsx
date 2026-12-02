import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type NavigationItemProps = Omit<ComponentProps<typeof Link>, "children"> & {
  /** Decorative icon (aria-hidden). It inherits the item's text color. */
  icon?: ReactNode;
  /** Marks the current page: sets aria-current="page" and the selected style. */
  selected?: boolean;
  /** "vertical" stacks the icon above the label (mobile bottom tab bar). */
  orientation?: "horizontal" | "vertical";
  children: ReactNode;
};

export function NavigationItem({
  icon,
  selected = false,
  orientation = "horizontal",
  className,
  children,
  ...props
}: NavigationItemProps) {
  const vertical = orientation === "vertical";
  return (
    <Link
      aria-current={selected ? "page" : undefined}
      className={[
        "flex w-full items-center rounded-vit-md transition-colors",
        vertical ? "min-h-14 flex-col justify-center gap-1 px-1 py-2 text-label-sm" : "min-h-11 gap-3 px-4 py-3 text-label",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus",
        selected
          ? "bg-surface-accent-subtle text-content-accent"
          : "text-content-secondary hover:bg-surface-muted",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {icon}
      <span className={vertical ? "text-center" : "min-w-0 flex-1"}>{children}</span>
    </Link>
  );
}
