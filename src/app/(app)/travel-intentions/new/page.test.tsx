import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/travel-intentions/new" }));

import NewTravelIntentionPage, { metadata } from "./page";

describe("Create travel intention page", () => {
  it("has a single h1, an explanation and the not-a-booking notice", () => {
    render(<NewTravelIntentionPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Create travel intention" })).toBeInTheDocument();
    expect(screen.getByText(/help you find students heading the same way/)).toBeInTheDocument();
    const note = screen.getByRole("note");
    expect(note).toHaveTextContent("Creating a travel intention does not book transport");
    expect(note).toHaveTextContent("Nothing is reserved or booked for you.");
  });

  it("is a main landmark with a breadcrumb back to My Travel Plans", () => {
    render(<NewTravelIntentionPage />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    const crumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(crumb).toHaveTextContent("My Travel Plans");
    expect(screen.getByRole("link", { name: "My Travel Plans" })).toHaveAttribute("href", "/travel-intentions");
  });

  it("includes the form and an honest how-it-works panel, with no fabricated matches or people", () => {
    render(<NewTravelIntentionPage />);
    expect(screen.getByRole("form", { name: "Create travel intention" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "How matching will work" })).toBeInTheDocument();
    expect(screen.getByText(/Matching isn.t live yet/)).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument(); // no avatars / student identities
    expect(screen.queryByText(/\d+ (students?|matches|seats?) (available|found|nearby)/i)).not.toBeInTheDocument();
  });

  it("sets a page title", () => {
    expect(metadata.title).toBe("Create travel intention · VIT Carpool");
  });

  it("uses a 24px mobile h1 that returns to the 32px H1 style from the sm breakpoint", () => {
    render(<NewTravelIntentionPage />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.className).toContain("text-h2");
    expect(h1.className).toContain("sm:text-h1");
    expect(h1.className).toContain("font-bold");
  });

  it("keeps the how-it-works column sticky on desktop", () => {
    render(<NewTravelIntentionPage />);
    const column = screen.getByRole("heading", { name: "How matching will work" }).closest("section")!.parentElement!;
    expect(column.className).toContain("lg:sticky");
    expect(column.className).toContain("lg:top-8");
  });
});
