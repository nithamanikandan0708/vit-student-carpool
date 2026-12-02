import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type NavigationItemProps = Omit<ComponentProps<typeof Link>, "children"> & {
  /** Decorative icon (aria-hidden). It inherits the item's text color. */
  icon?: ReactNode;
  /** Marks the current page: sets aria-current="page" and the selected style. */
  selected?: boolean;
  children: ReactNode;
};

export function NavigationItem({ icon, selected = false, className, children, ...props }: NavigationItemProps) {
  return (
    <Link
      aria-current={selected ? "page" : undefined}
      className={[
        "flex min-h-11 w-full items-center gap-3 rounded-vit-md px-4 py-3 text-label transition-colors",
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
      <span className="min-w-0 flex-1">{children}</span>
    </Link>
  );
}
