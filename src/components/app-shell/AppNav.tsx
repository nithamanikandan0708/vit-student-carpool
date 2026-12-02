"use client";

import { usePathname } from "next/navigation";
import { NavigationItem } from "@/components/ui/NavigationItem";
import { isCurrent, NAV_ITEMS } from "./nav-items";

/** Primary navigation. "sidebar" is for desktop; "tabbar" is the mobile bottom tab bar. */
export function AppNav({ variant }: { variant: "sidebar" | "tabbar" }) {
  const pathname = usePathname();

  if (variant === "tabbar") {
    return (
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t border-line-default bg-surface-page px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        {NAV_ITEMS.map(({ href, label, Icon }) => (
          <NavigationItem key={href} href={href} icon={<Icon />} orientation="vertical" selected={isCurrent(pathname, href)}>
            {label}
          </NavigationItem>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, Icon }) => (
        <NavigationItem key={href} href={href} icon={<Icon />} selected={isCurrent(pathname, href)}>
          {label}
        </NavigationItem>
      ))}
    </nav>
  );
}
