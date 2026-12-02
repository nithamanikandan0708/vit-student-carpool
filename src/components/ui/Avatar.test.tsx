import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, getInitials } from "./Avatar";

describe("getInitials", () => {
  it.each([
    ["Aarav Kumar", "AK"],
    ["priya", "P"],
    ["  mary  jane  watson ", "MW"],
    ["", "?"],
    ["   ", "?"],
  ])("%j -> %j", (input, expected) => {
    expect(getInitials(input)).toBe(expected);
  });
});

describe("Avatar", () => {
  it("exposes the person's name as its accessible name and hides the initials from AT", () => {
    render(<Avatar name="Aarav Kumar" />);
    const img = screen.getByRole("img", { name: "Aarav Kumar" });
    expect(img).toBeInTheDocument();
    expect(screen.getByText("AK")).toHaveAttribute("aria-hidden", "true");
  });

  it.each([
    ["sm", "size-8"],
    ["md", "size-10"],
    ["lg", "size-14"],
  ] as const)("renders %s size", (size, cls) => {
    render(<Avatar name="A B" size={size} />);
    expect(screen.getByRole("img").className).toContain(cls);
  });

  it("defaults to md", () => {
    render(<Avatar name="A B" />);
    expect(screen.getByRole("img").className).toContain("size-10");
  });
});
