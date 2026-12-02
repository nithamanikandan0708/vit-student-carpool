import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SearchField } from "./SearchField";

describe("SearchField", () => {
  it("is a search landmark with an accessible name for the input", () => {
    render(<SearchField />);
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search" })).toBeInTheDocument();
  });

  it("accepts a custom accessible label and placeholder", () => {
    render(<SearchField label="Search rides" placeholder="Where to?" />);
    const box = screen.getByRole("searchbox", { name: "Search rides" });
    expect(box).toHaveAttribute("placeholder", "Where to?");
  });

  it("hides the decorative icon from assistive tech", () => {
    const { container } = render(<SearchField />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("reports typing and is keyboard focusable", () => {
    const onChange = vi.fn();
    render(<SearchField onChange={onChange} />);
    const box = screen.getByRole("searchbox");
    box.focus();
    expect(box).toHaveFocus();
    fireEvent.change(box, { target: { value: "airport" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("supports disabled", () => {
    render(<SearchField disabled />);
    expect(screen.getByRole("searchbox")).toBeDisabled();
  });
});
