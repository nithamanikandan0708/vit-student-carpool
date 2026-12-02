import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardIcon } from "./icons";
import { NavigationItem } from "./NavigationItem";

describe("NavigationItem", () => {
  it("renders a link with its label and href", () => {
    render(<NavigationItem href="/explore">Explore</NavigationItem>);
    expect(screen.getByRole("link", { name: "Explore" })).toHaveAttribute("href", "/explore");
  });

  it("marks the current page with aria-current only when selected", () => {
    const { rerender } = render(<NavigationItem href="/a" selected>Plans</NavigationItem>);
    expect(screen.getByRole("link", { name: "Plans" })).toHaveAttribute("aria-current", "page");
    rerender(<NavigationItem href="/a">Plans</NavigationItem>);
    expect(screen.getByRole("link", { name: "Plans" })).not.toHaveAttribute("aria-current");
  });

  it("keeps the icon out of the accessible name", () => {
    const { container } = render(
      <NavigationItem href="/d" icon={<DashboardIcon />}>Dashboard</NavigationItem>,
    );
    expect(screen.getByRole("link")).toHaveAccessibleName("Dashboard");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("is keyboard focusable and has a visible focus style", () => {
    render(<NavigationItem href="/p">Profile</NavigationItem>);
    const link = screen.getByRole("link", { name: "Profile" });
    link.focus();
    expect(link).toHaveFocus();
    expect(link.className).toContain("focus-visible:outline-2");
  });

  it("styles selected differently from default", () => {
    const { rerender } = render(<NavigationItem href="/p">P</NavigationItem>);
    expect(screen.getByRole("link").className).toContain("hover:bg-surface-muted");
    rerender(<NavigationItem href="/p" selected>P</NavigationItem>);
    expect(screen.getByRole("link").className).toContain("bg-surface-accent-subtle");
  });

  it("supports a vertical (tab bar) orientation", () => {
    const { rerender } = render(<NavigationItem href="/p">P</NavigationItem>);
    expect(screen.getByRole("link").className).toContain("min-h-11");
    rerender(<NavigationItem href="/p" orientation="vertical">P</NavigationItem>);
    expect(screen.getByRole("link").className).toContain("flex-col");
    expect(screen.getByRole("link").className).toContain("min-h-14");
    // top-aligned so icons line up whether the label wraps to one line or two
    expect(screen.getByRole("link").className).toContain("justify-start");
    expect(screen.getByRole("link").className).not.toContain("justify-center");
  });
});
