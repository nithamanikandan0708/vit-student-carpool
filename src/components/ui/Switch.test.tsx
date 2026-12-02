import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("exposes role=switch with its label as the accessible name and checked state", () => {
    const { rerender } = render(<Switch label="Flexible timing" checked={false} onCheckedChange={() => {}} />);
    const sw = screen.getByRole("switch", { name: "Flexible timing" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    rerender(<Switch label="Flexible timing" checked onCheckedChange={() => {}} />);
    expect(screen.getByRole("switch", { name: "Flexible timing" })).toHaveAttribute("aria-checked", "true");
  });

  it("toggles on click, on label click, and reports the new value", () => {
    const onChange = vi.fn();
    render(<Switch label="Flexible timing" checked={false} onCheckedChange={onChange} />);
    fireEvent.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByText("Flexible timing"));
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("links the description", () => {
    render(<Switch label="Flexible" description="Match nearby times" checked={false} onCheckedChange={() => {}} />);
    expect(screen.getByRole("switch")).toHaveAccessibleDescription("Match nearby times");
  });

  it("is a keyboard-focusable button with a visible focus style", () => {
    render(<Switch label="Flexible" checked={false} onCheckedChange={() => {}} />);
    const sw = screen.getByRole("switch");
    sw.focus();
    expect(sw).toHaveFocus();
    expect(sw.tagName).toBe("BUTTON");
    expect(sw.className).toContain("focus-visible:outline-2");
  });

  it("does not toggle when disabled", () => {
    const onChange = vi.fn();
    render(<Switch label="Flexible" checked={false} onCheckedChange={onChange} disabled />);
    fireEvent.click(screen.getByRole("switch"));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("switch")).toBeDisabled();
  });
});
