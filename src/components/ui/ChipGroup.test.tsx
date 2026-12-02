import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChipGroup } from "./ChipGroup";

const options = [
  { value: "30", label: "30 min" },
  { value: "60", label: "1 hour" },
  { value: "120", label: "2 hours" },
];

describe("ChipGroup", () => {
  it("is a labelled radio group with one checked option", () => {
    render(<ChipGroup legend="Flexibility window" name="win" options={options} value="60" onValueChange={() => {}} />);
    expect(screen.getByRole("group", { name: "Flexibility window" })).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "1 hour" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "30 min" })).not.toBeChecked();
  });

  it("selects another option and reports the value", () => {
    const onChange = vi.fn();
    render(<ChipGroup legend="Window" name="win" options={options} value="60" onValueChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "2 hours" }));
    expect(onChange).toHaveBeenCalledWith("120");
  });

  it("shows a check icon on the selected chip only (selection is not color-only)", () => {
    const { container } = render(<ChipGroup legend="Window" name="win" options={options} value="30" onValueChange={() => {}} />);
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(screen.getByText("30 min").querySelector("svg")).not.toBeNull();
  });

  it("uses native radios so the group is one tab stop with keyboard focus", () => {
    render(<ChipGroup legend="Window" name="win" options={options} value="60" onValueChange={() => {}} />);
    const radio = screen.getByRole("radio", { name: "1 hour" });
    radio.focus();
    expect(radio).toHaveFocus();
    expect(radio).toHaveAttribute("type", "radio");
    expect(radio).toHaveAttribute("name", "win");
  });

  it("describes the group with its error", () => {
    render(<ChipGroup legend="Window" name="win" options={options} value="" onValueChange={() => {}} error="Pick one" />);
    expect(screen.getByRole("group", { name: "Window" })).toHaveAccessibleDescription("Pick one");
  });

  it("renders the error at 14px", () => {
    render(<ChipGroup legend="Window" name="win" options={options} value="" onValueChange={() => {}} error="Pick one" />);
    expect(screen.getByText("Pick one").className).toContain("text-body-sm");
  });

  it("lets chips share a row equally on narrow screens (flex-1) and keeps a 44px height", () => {
    render(<ChipGroup legend="Window" name="win" options={options} value="60" onValueChange={() => {}} />);
    for (const radio of screen.getAllByRole("radio")) {
      const label = radio.closest("label")!;
      expect(label.className).toContain("flex-1");
      expect(label.className).toContain("min-w-[4.5rem]");
      expect(radio.nextElementSibling!.className).toContain("min-h-11");
    }
  });
});
