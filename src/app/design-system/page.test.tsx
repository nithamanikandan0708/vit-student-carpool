import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

describe("/design-system access", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("renders in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const { default: Page } = await import("./page");
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: "VIT Carpool design system" })).toBeInTheDocument();
  });

  it("renders under test", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const { default: Page } = await import("./page");
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("is a 404 in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const { default: Page } = await import("./page");
    expect(() => Page()).toThrow("NEXT_NOT_FOUND");
  });
});
