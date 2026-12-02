import type { ComponentType, SVGProps } from "react";
import { DashboardIcon, ExploreIcon, PlansIcon, ProfileIcon } from "@/components/ui/icons";

export type NavItem = { href: string; label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> };

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", Icon: DashboardIcon },
  { href: "/explore", label: "Explore", Icon: ExploreIcon },
  { href: "/travel-intentions", label: "My Travel Plans", Icon: PlansIcon },
  { href: "/profile", label: "Profile", Icon: ProfileIcon },
];

/** A nav item is current for its own route and any route nested beneath it. */
export function isCurrent(pathname: string | null, href: string) {
  return pathname === href || (pathname?.startsWith(href + "/") ?? false);
}
