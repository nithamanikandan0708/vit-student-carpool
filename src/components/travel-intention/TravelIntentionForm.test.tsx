import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TravelIntentionForm } from "./TravelIntentionForm";

// 2026-12-02 10:30 IST. Only Date is faked, so timers and focus still work.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-02T05:00:00Z"));
});
afterEach(() => vi.useRealTimers());

const field = (name: string) => screen.getByLabelText(name, { exact: true }) as HTMLInputElement;
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Find Compatible Travellers" }));
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });

function fillValid(extra: { to?: string; date?: string; time?: string } = {}) {
  type("Destination", extra.to ?? "Chennai Airport");
  type("Travel date", extra.date ?? "2026-12-05");
  type("Departure time (IST)", extra.time ?? "06:30");
}

describe("TravelIntentionForm: initial state", () => {
  it("defaults the start to VIT Vellore (editable), with one traveller and flexible timing off", () => {
    render(<TravelIntentionForm />);
    expect(field("Starting location")).toHaveValue("VIT Vellore");
    expect(field("Starting location")).not.toBeDisabled();
    expect(field("Destination")).toHaveValue("");
    expect(screen.getByRole("switch", { name: "Flexible timing" })).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByRole("group", { name: /earlier or later/ })).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Total students travelling (including you)" })).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("states that no transport is booked, near the primary action", () => {
    render(<TravelIntentionForm />);
    expect(screen.getByText("Creating a travel intention doesn't book transport.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Find Compatible Travellers" })).toHaveAttribute("type", "submit");
  });

  it("sets the date input's min to today in India time", () => {
    render(<TravelIntentionForm />);
    expect(field("Travel date")).toHaveAttribute("min", "2026-12-02");
  });

  it("shows leading calendar and clock icons and mutes the empty date/time like placeholders", () => {
    render(<TravelIntentionForm />);
    for (const label of ["Travel date", "Departure time (IST)"]) {
      const input = field(label);
      expect(input.parentElement!.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      expect(input.className).toContain("pl-11");
      expect(input).toHaveAttribute("data-empty", "true");
      expect(input.className).toContain("data-[empty=true]:text-content-muted");
    }
    type("Travel date", "2026-12-05");
    type("Departure time (IST)", "06:30");
    expect(field("Travel date")).toHaveAttribute("data-empty", "false");
    expect(field("Departure time (IST)")).toHaveAttribute("data-empty", "false");
  });

  it("aligns Route and When on the same 3-column template", () => {
    render(<TravelIntentionForm />);
    const template = "sm:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)]";
    const routeRow = field("Starting location").closest("div.grid")!;
    const whenRow = field("Travel date").closest("div.grid")!;
    expect(routeRow.className).toContain(template);
    expect(whenRow.className).toContain(template);
    expect(field("Destination").closest("div.flex")!.className).not.toContain("col-start");
    expect(field("Travel date").closest("div.flex")!.className).toContain("sm:col-start-1");
    expect(field("Departure time (IST)").closest("div.flex")!.className).toContain("sm:col-start-3");
  });

  it("keeps the notes box compact (3 rows)", () => {
    render(<TravelIntentionForm />);
    expect(screen.getByLabelText("Additional preferences or notes")).toHaveAttribute("rows", "3");
  });

  it("labels notes as optional with a 300 character limit", () => {
    render(<TravelIntentionForm />);
    expect(screen.getByText("Optional")).toBeInTheDocument();
    expect(screen.getByLabelText("Additional preferences or notes")).toHaveAttribute("maxlength", "300");
  });
});

describe("TravelIntentionForm: validation", () => {
  it("shows an alert summary and per-field errors, and focuses the first invalid field", () => {
    render(<TravelIntentionForm />);
    submit();
    const alert = screen.getByRole("alert");
    expect(within(alert).getAllByRole("link").map((a) => a.textContent)).toEqual([
      "Enter a destination.",
      "Choose a travel date.",
      "Choose a departure time.",
    ]);
    expect(field("Destination")).toHaveFocus();
    for (const label of ["Destination", "Travel date", "Departure time (IST)"]) {
      expect(field(label)).toHaveAttribute("aria-invalid", "true");
    }
    expect(field("Destination")).toHaveAccessibleDescription("Enter a destination.");
    expect(field("Starting location")).not.toHaveAttribute("aria-invalid");
  });

  it("keeps danger styling on a focused invalid field and shows errors at 14px", () => {
    render(<TravelIntentionForm />);
    submit();
    const dest = field("Destination");
    expect(dest).toHaveFocus();
    expect(dest.className).toContain("focus-within:border-line-danger");
    expect(dest.className).toContain("focus-within:outline-line-danger");
    expect(dest.className).not.toContain("focus-within:border-line-focus");
    const message = document.getElementById("ti-to-message")!;
    expect(message).toHaveTextContent("Enter a destination.");
    expect(message.className).toContain("text-body-sm");
    expect(message.className).not.toContain("text-caption");
  });

  it("summary links move focus to the field", () => {
    render(<TravelIntentionForm />);
    submit();
    fireEvent.click(screen.getByRole("link", { name: "Choose a travel date." }));
    expect(field("Travel date")).toHaveFocus();
  });

  it("clears errors as the user corrects fields after a failed attempt", () => {
    render(<TravelIntentionForm />);
    submit();
    type("Destination", "Chennai Airport");
    expect(field("Destination")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByRole("alert")).not.toHaveTextContent("Enter a destination.");
    type("Travel date", "2026-12-05");
    type("Departure time (IST)", "06:30");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("rejects a date in the past using India time", () => {
    render(<TravelIntentionForm />);
    fillValid({ date: "2026-12-01" });
    submit();
    expect(field("Travel date")).toHaveAccessibleDescription("Travel date can't be in the past (India time).");
    expect(field("Travel date")).toHaveFocus();
  });

  it("rejects today's time at or before the current IST minute, accepts the next minute", () => {
    render(<TravelIntentionForm />);
    fillValid({ date: "2026-12-02", time: "10:30" });
    submit();
    expect(field("Departure time (IST)")).toHaveAttribute("aria-invalid", "true");
    type("Departure time (IST)", "10:31");
    expect(field("Departure time (IST)")).not.toHaveAttribute("aria-invalid"); // error clears as soon as it is fixed
    submit();
    expect(screen.getByRole("heading", { name: "Preview of your travel intention" })).toBeInTheDocument();
  });

  it("rejects an identical start and destination", () => {
    render(<TravelIntentionForm />);
    fillValid({ to: " vit  vellore " });
    submit();
    expect(field("Destination")).toHaveAccessibleDescription("Destination must be different from the starting location.");
  });

  it("requires a starting location now that it is editable", () => {
    render(<TravelIntentionForm />);
    fillValid();
    type("Starting location", "");
    submit();
    expect(field("Starting location")).toHaveAccessibleDescription("Enter a starting location.");
    expect(field("Starting location")).toHaveFocus();
  });
});

describe("TravelIntentionForm: both directions", () => {
  it("swaps start and destination", () => {
    render(<TravelIntentionForm />);
    type("Destination", "Chennai Airport");
    fireEvent.click(screen.getByRole("button", { name: "Swap locations" }));
    expect(field("Starting location")).toHaveValue("Chennai Airport");
    expect(field("Destination")).toHaveValue("VIT Vellore");
  });

  it("accepts a journey that ends at VIT", () => {
    render(<TravelIntentionForm />);
    type("Starting location", "Chennai Airport");
    fillValid({ to: "VIT Vellore" });
    submit();
    expect(screen.getByText("Chennai Airport → VIT Vellore")).toBeInTheDocument();
  });

  it("accepts a journey that neither starts nor ends at VIT", () => {
    render(<TravelIntentionForm />);
    type("Starting location", "Bengaluru");
    fillValid({ to: "Hyderabad" });
    submit();
    expect(screen.getByText("Bengaluru → Hyderabad")).toBeInTheDocument();
  });
});

describe("TravelIntentionForm: flexible timing and travellers", () => {
  it("reveals the window chips when the switch is on and carries the choice to the preview", () => {
    render(<TravelIntentionForm />);
    fireEvent.click(screen.getByRole("switch", { name: "Flexible timing" }));
    expect(screen.getByRole("switch", { name: "Flexible timing" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "1 hour" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "2 hours" }));
    fillValid();
    submit();
    expect(screen.getByText("Flexible: ± 120 minutes")).toBeInTheDocument();
  });

  it("stops the traveller count at 6 and cannot go below 1", () => {
    render(<TravelIntentionForm />);
    const inc = screen.getByRole("button", { name: "Increase" });
    for (let i = 0; i < 10; i++) fireEvent.click(inc);
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(inc).toHaveAttribute("aria-disabled", "true");
    const dec = screen.getByRole("button", { name: "Decrease" });
    for (let i = 0; i < 10; i++) fireEvent.click(dec);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(dec).toHaveAttribute("aria-disabled", "true");
  });
});

describe("TravelIntentionForm: demonstration state", () => {
  it("shows a clearly labelled demo that saves nothing and fabricates no matches", () => {
    render(<TravelIntentionForm />);
    fillValid();
    fireEvent.change(screen.getByLabelText("Additional preferences or notes"), { target: { value: "Two suitcases" } });
    submit();

    const panel = screen.getByRole("region", { name: "Preview of your travel intention" });
    expect(panel).toHaveFocus();
    expect(within(panel).getByText("Demonstration only")).toBeInTheDocument();
    expect(panel).toHaveTextContent("nothing has been saved or submitted");
    expect(panel).toHaveTextContent("no travel intention has been created");
    expect(panel).toHaveTextContent("no travellers have been matched");
    expect(within(panel).getByText("VIT Vellore → Chennai Airport")).toBeInTheDocument();
    expect(within(panel).getByText("Sat, 5 Dec 2026")).toBeInTheDocument();
    expect(within(panel).getByText("6:30 AM IST")).toBeInTheDocument();
    expect(within(panel).getByText("Two suitcases")).toBeInTheDocument();
    expect(within(panel).getByText("1 (including you)")).toBeInTheDocument();
    // no success / live-match / booking claims
    expect(screen.queryByText(/success|confirmed|booked|match(es)? found|created!/i)).not.toBeInTheDocument();
  });

  it("returns to the form with values preserved via Edit details", () => {
    vi.useRealTimers();
    render(<TravelIntentionForm />);
    // far-future date so the real clock is irrelevant
    fillValid({ to: "Chennai Airport", date: "2099-01-05" });
    submit();
    fireEvent.click(screen.getByRole("button", { name: "Edit details" }));
    expect(field("Destination")).toHaveValue("Chennai Airport");
    expect(field("Travel date")).toHaveValue("2099-01-05");
    expect(screen.getByRole("button", { name: "Find Compatible Travellers" })).toBeInTheDocument();
  });
});
