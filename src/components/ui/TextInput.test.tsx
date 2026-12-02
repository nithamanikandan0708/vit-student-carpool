import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SearchIcon } from "./icons";
import { TextInput } from "./TextInput";

describe("TextInput", () => {
  it("associates the visible label with the input", () => {
    render(<TextInput label="Destination" />);
    expect(screen.getByLabelText("Destination")).toBeInstanceOf(HTMLInputElement);
  });

  it("uses a provided id for the label association", () => {
    render(<TextInput label="Destination" id="dest" />);
    expect(screen.getByLabelText("Destination")).toHaveAttribute("id", "dest");
  });

  it("describes the input with helper text", () => {
    render(<TextInput label="Destination" helperText="City or station" />);
    const input = screen.getByLabelText("Destination");
    expect(input).toHaveAccessibleDescription("City or station");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("shows an error: aria-invalid, described by the error message, replacing helper text", () => {
    render(<TextInput label="Destination" helperText="City or station" error="Enter a destination" />);
    const input = screen.getByLabelText("Destination");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter a destination");
    expect(screen.queryByText("City or station")).not.toBeInTheDocument();
  });

  it("reports typing via onChange and is keyboard focusable", () => {
    const onChange = vi.fn();
    render(<TextInput label="Destination" onChange={onChange} />);
    const input = screen.getByLabelText("Destination");
    input.focus();
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: "Chennai" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue("Chennai");
  });

  it("supports disabled", () => {
    render(<TextInput label="Destination" disabled />);
    expect(screen.getByLabelText("Destination")).toBeDisabled();
  });

  it("keeps helper text readable (not the disabled grey) when the field is disabled", () => {
    render(<TextInput label="Notes" disabled helperText="Unavailable right now" />);
    const helper = screen.getByText("Unavailable right now");
    expect(helper.className).toContain("text-content-secondary");
    expect(helper.className).not.toContain("text-content-disabled");
  });

  it("gives two inputs distinct ids when none are provided", () => {
    render(<><TextInput label="A" /><TextInput label="B" /></>);
    expect(screen.getByLabelText("A").id).not.toBe(screen.getByLabelText("B").id);
  });

  it("renders a decorative leading icon and pads the text clear of it", () => {
    const { container } = render(<TextInput label="Destination" leadingIcon={<SearchIcon />} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByLabelText("Destination").className).toContain("pl-11");
    expect(screen.getByLabelText("Destination")).toHaveAccessibleName("Destination");
  });
});
