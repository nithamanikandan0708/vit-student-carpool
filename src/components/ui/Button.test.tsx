import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders its label as an accessible button that defaults to type=button", () => {
    render(<Button>Book a seat</Button>);
    const btn = screen.getByRole("button", { name: "Book a seat" });
    expect(btn).toHaveAttribute("type", "button");
  });

  it("calls onClick when enabled", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick when disabled and exposes the disabled state", () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Go</Button>);
    const btn = screen.getByRole("button", { name: "Go" });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("is keyboard focusable and has a visible focus-ring style", () => {
    render(<Button>Focus me</Button>);
    const btn = screen.getByRole("button", { name: "Focus me" });
    btn.focus();
    expect(btn).toHaveFocus();
    expect(btn.className).toContain("focus-visible:outline-2");
  });

  it("applies primary by default and secondary on request", () => {
    const { rerender } = render(<Button>A</Button>);
    expect(screen.getByRole("button").className).toContain("bg-surface-primary");
    rerender(<Button variant="secondary">A</Button>);
    expect(screen.getByRole("button").className).toContain("border-line-primary");
  });

  it("merges a custom className and allows submit type", () => {
    render(<Button type="submit" className="w-full">Send</Button>);
    const btn = screen.getByRole("button", { name: "Send" });
    expect(btn).toHaveAttribute("type", "submit");
    expect(btn.className).toContain("w-full");
  });
});
