import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pathname = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => pathname() }));

import { AppNav } from "./AppNav";
import { isCurrent, NAV_ITEMS } from "./nav-items";

describe("isCurrent", () => {
  it("matches the route and nested routes only", () => {
    expect(isCurrent("/travel-intentions", "/travel-intentions")).toBe(true);
    expect(isCurrent("/travel-intentions/new", "/travel-intentions")).toBe(true);
    expect(isCurrent("/travel-intentions-archive", "/travel-intentions")).toBe(false);
    expect(isCurrent("/explore", "/travel-intentions")).toBe(false);
    expect(isCurrent(null, "/explore")).toBe(false);
  });
});

describe("AppNav", () => {
  beforeEach(() => pathname.mockReturnValue("/travel-intentions/new"));

  it.each(["sidebar", "tabbar"] as const)("%s lists the four destinations", (variant) => {
    render(<AppNav variant={variant} />);
    const nav = screen.getByRole("navigation", { name: "Primary" });
    const names = within(nav).getAllByRole("link").map((a) => a.textContent);
    expect(names).toEqual(["Dashboard", "Explore", "My Travel Plans", "Profile"]);
    expect(NAV_ITEMS).toHaveLength(4);
  });

  it.each(["sidebar", "tabbar"] as const)("%s marks only My Travel Plans current on /travel-intentions/new", (variant) => {
    render(<AppNav variant={variant} />);
    const current = screen.getAllByRole("link").filter((a) => a.getAttribute("aria-current") === "page");
    expect(current.map((a) => a.textContent)).toEqual(["My Travel Plans"]);
  });

  it("uses real routes for every link", () => {
    render(<AppNav variant="sidebar" />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "/dashboard",
      "/explore",
      "/travel-intentions",
      "/profile",
    ]);
  });

  it("tab bar items are stacked vertically for mobile", () => {
    render(<AppNav variant="tabbar" />);
    for (const a of screen.getAllByRole("link")) expect(a.className).toContain("flex-col");
  });

  it("selection follows the pathname", () => {
    pathname.mockReturnValue("/explore");
    render(<AppNav variant="sidebar" />);
    expect(screen.getByRole("link", { name: "Explore" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "My Travel Plans" })).not.toHaveAttribute("aria-current");
  });
});
