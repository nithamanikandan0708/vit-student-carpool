import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Textarea } from "./Textarea";

describe("Textarea", () => {
  it("associates the label and shows the Optional tag", () => {
    render(<Textarea label="Notes" value="" onChange={() => {}} maxLength={300} optional />);
    expect(screen.getByLabelText("Notes")).toBeInstanceOf(HTMLTextAreaElement);
    expect(screen.getByText("Optional")).toBeInTheDocument();
  });

  it("shows a live character count and enforces maxLength", () => {
    render(<Textarea label="Notes" value="hello" onChange={() => {}} maxLength={300} />);
    expect(screen.getByText("5 / 300")).toBeInTheDocument();
    expect(screen.getByLabelText("Notes")).toHaveAttribute("maxlength", "300");
  });

  it("describes the field with the counter and the helper text", () => {
    render(<Textarea label="Notes" value="" onChange={() => {}} maxLength={300} helperText="Anything useful" />);
    expect(screen.getByLabelText("Notes")).toHaveAccessibleDescription("Anything useful 0 / 300");
  });

  it("flags errors with aria-invalid and the error message", () => {
    render(<Textarea label="Notes" value="" onChange={() => {}} maxLength={300} error="Too long" />);
    const field = screen.getByLabelText("Notes");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAccessibleDescription(/Too long/);
  });

  it("reports changes and is focusable", () => {
    const onChange = vi.fn();
    render(<Textarea label="Notes" value="" onChange={onChange} maxLength={300} />);
    const field = screen.getByLabelText("Notes");
    field.focus();
    expect(field).toHaveFocus();
    fireEvent.change(field, { target: { value: "x" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("error state: danger overrides focus styling and the message is 14px; helper stays 12px", () => {
    const { rerender } = render(<Textarea label="Notes" value="" onChange={() => {}} maxLength={300} error="Too long" />);
    const field = screen.getByLabelText("Notes");
    expect(field.className).toContain("focus-visible:border-line-danger");
    expect(field.className).not.toContain("focus-visible:border-line-focus");
    expect(screen.getByText("Too long").className).toContain("text-body-sm");
    rerender(<Textarea label="Notes" value="" onChange={() => {}} maxLength={300} helperText="Be brief" />);
    expect(screen.getByText("Be brief").className).toContain("text-caption");
  });
});
