import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InfoCallout } from "./InfoCallout";

describe("InfoCallout", () => {
  it("renders a note with title and body, and hides the icon from assistive tech", () => {
    const { container } = render(<InfoCallout title="No booking">This only helps you discover travellers.</InfoCallout>);
    const note = screen.getByRole("note");
    expect(note).toHaveTextContent("No booking");
    expect(note).toHaveTextContent("This only helps you discover travellers.");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
