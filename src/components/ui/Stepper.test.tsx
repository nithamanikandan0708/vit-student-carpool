import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Stepper } from "./Stepper";

const setup = (value: number, onValueChange = vi.fn()) => {
  render(<Stepper label="Total students" value={value} min={1} max={6} onValueChange={onValueChange} hint="Up to 6" />);
  return onValueChange;
};

describe("Stepper", () => {
  it("is a labelled group showing the value and hint", () => {
    setup(3);
    const group = screen.getByRole("group", { name: "Total students" });
    expect(group).toHaveAccessibleDescription("Up to 6");
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("increments and decrements", () => {
    const onChange = setup(3);
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    fireEvent.click(screen.getByRole("button", { name: "Decrease" }));
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it("cannot go below the minimum and exposes aria-disabled", () => {
    const onChange = setup(1);
    const dec = screen.getByRole("button", { name: "Decrease" });
    expect(dec).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(dec);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Increase" })).toHaveAttribute("aria-disabled", "false");
  });

  it("cannot go above the maximum", () => {
    const onChange = setup(6);
    const inc = screen.getByRole("button", { name: "Increase" });
    expect(inc).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(inc);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps keyboard focus on a button at the limit (aria-disabled, not disabled)", () => {
    setup(6);
    const inc = screen.getByRole("button", { name: "Increase" });
    inc.focus();
    expect(inc).toHaveFocus();
    expect(inc).not.toBeDisabled();
  });

  it("announces value changes politely", () => {
    setup(2);
    expect(screen.getByText("2")).toHaveAttribute("aria-live", "polite");
  });

  it("shows the hint inline beside the buttons, and an error below at 14px", () => {
    const { rerender } = render(<Stepper label="Total" value={2} min={1} max={6} onValueChange={() => {}} hint="Up to 6" />);
    const hint = screen.getByText("Up to 6");
    expect(hint.parentElement).toBe(screen.getByRole("button", { name: "Increase" }).parentElement); // same row
    expect(hint.className).toContain("text-caption");
    rerender(<Stepper label="Total" value={2} min={1} max={6} onValueChange={() => {}} hint="Up to 6" error="Choose 1 to 6" />);
    expect(screen.queryByText("Up to 6")).not.toBeInTheDocument();
    const error = screen.getByText("Choose 1 to 6");
    expect(error.className).toContain("text-body-sm");
    expect(screen.getByRole("group", { name: "Total" })).toHaveAccessibleDescription("Choose 1 to 6");
  });
});
