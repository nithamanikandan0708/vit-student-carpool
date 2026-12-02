import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBadge, type RideStatus } from "./StatusBadge";

describe("StatusBadge", () => {
  it.each<[RideStatus, string]>([
    ["open", "Open"],
    ["few-seats", "Few Seats"],
    ["full", "Full"],
    ["completed", "Completed"],
  ])("shows a text label for %s so status is not color-only", (status, text) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("allows a custom label", () => {
    render(<StatusBadge status="open" label="2 seats" />);
    expect(screen.getByText("2 seats")).toBeInTheDocument();
    expect(screen.queryByText("Open")).not.toBeInTheDocument();
  });

  it("uses distinct tones per status", () => {
    const { rerender } = render(<StatusBadge status="full" data-testid="b" />);
    expect(screen.getByTestId("b").className).toContain("bg-status-danger-bg");
    rerender(<StatusBadge status="few-seats" data-testid="b" />);
    expect(screen.getByTestId("b").className).toContain("bg-status-warning-bg");
  });
});
