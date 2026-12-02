import { describe, expect, it } from "vitest";
import {
  defaultValues,
  MAX_TRAVELLERS,
  validateTravelIntention,
  type TravelIntentionValues,
} from "./schema";

// 2026-12-02 10:30:00 IST (05:00 UTC), a Wednesday.
const NOW = new Date("2026-12-02T05:00:00Z");

const valid: TravelIntentionValues = {
  ...defaultValues,
  to: "Chennai International Airport",
  date: "2026-12-05",
  time: "06:30",
};

const check = (patch: Partial<TravelIntentionValues>, now = NOW) => validateTravelIntention({ ...valid, ...patch }, now);
const errorsOf = (patch: Partial<TravelIntentionValues>, now = NOW) => {
  const r = check(patch, now);
  return r.success ? {} : r.errors;
};

describe("defaults", () => {
  it("starts at VIT Vellore with one traveller and flexible timing off", () => {
    expect(defaultValues).toMatchObject({ from: "VIT Vellore", travellers: 1, flexible: false });
  });
});

describe("valid input", () => {
  it("passes and returns trimmed data", () => {
    const r = check({ from: "  VIT Vellore ", to: "  Chennai Airport  ", notes: "  window seat  " });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data).toMatchObject({ from: "VIT Vellore", to: "Chennai Airport", notes: "window seat" });
  });

  it("supports both directions: to VIT and from VIT", () => {
    expect(check({ from: "Chennai Airport", to: "VIT Vellore" }).success).toBe(true);
    expect(check({ from: "VIT Vellore", to: "Chennai Airport" }).success).toBe(true);
  });

  it("does not require either end to be VIT", () => {
    expect(check({ from: "Bengaluru", to: "Hyderabad" }).success).toBe(true);
  });
});

describe("locations", () => {
  it("requires both", () => {
    expect(errorsOf({ from: "" }).from).toBe("Enter a starting location.");
    expect(errorsOf({ to: "   " }).to).toBe("Enter a destination.");
  });

  it("enforces length boundaries (2..100)", () => {
    expect(errorsOf({ to: "A" }).to).toMatch(/at least 2/);
    expect(errorsOf({ to: "AB" }).to).toBeUndefined();
    expect(errorsOf({ to: "x".repeat(100) }).to).toBeUndefined();
    expect(errorsOf({ to: "x".repeat(101) }).to).toMatch(/100 characters or fewer/);
  });

  it("rejects an identical start and destination, ignoring case and spacing", () => {
    expect(errorsOf({ from: "VIT Vellore", to: "vit   vellore " }).to).toBe(
      "Destination must be different from the starting location.",
    );
  });
});

describe("date (India time)", () => {
  it("rejects malformed and impossible dates", () => {
    for (const date of ["2026-02-30", "2026-13-01", "05-12-2026", "tomorrow"]) {
      expect(errorsOf({ date }).date, date).toBe("Enter a valid date.");
    }
  });

  it("requires a date", () => {
    expect(errorsOf({ date: "" }).date).toBe("Choose a travel date.");
  });

  it("accepts today and the future, rejects yesterday", () => {
    expect(errorsOf({ date: "2026-12-02", time: "23:00" }).date).toBeUndefined();
    expect(errorsOf({ date: "2026-12-03" }).date).toBeUndefined();
    expect(errorsOf({ date: "2026-12-01" }).date).toMatch(/can't be in the past/);
  });

  it("uses the IST date at the 23:59:59 / 00:00:00 IST boundary, not UTC", () => {
    const lastSecondOfDec2 = new Date("2026-12-02T18:29:59Z"); // 23:59:59 IST Dec 2
    const firstSecondOfDec3 = new Date("2026-12-02T18:30:00Z"); // 00:00:00 IST Dec 3
    expect(errorsOf({ date: "2026-12-02", time: "23:59" }, lastSecondOfDec2).date).toBeUndefined();
    expect(errorsOf({ date: "2026-12-01" }, lastSecondOfDec2).date).toMatch(/past/);
    expect(errorsOf({ date: "2026-12-02" }, firstSecondOfDec3).date).toMatch(/past/);
    expect(errorsOf({ date: "2026-12-03" }, firstSecondOfDec3).date).toBeUndefined();
  });

  it("treats a UTC-evening instant as the next IST day", () => {
    // 2026-12-02 20:00 UTC is 01:30 IST on 3 Dec: 2 Dec is already past in India.
    expect(errorsOf({ date: "2026-12-02" }, new Date("2026-12-02T20:00:00Z")).date).toMatch(/past/);
  });
});

describe("time (India time)", () => {
  it("requires a time and a valid 24h HH:mm", () => {
    expect(errorsOf({ time: "" }).time).toBe("Choose a departure time.");
    for (const time of ["24:00", "12:60", "9:30", "06:30:00"]) {
      expect(errorsOf({ time }).time, time).toBe("Enter a valid time.");
    }
    for (const time of ["00:00", "23:59"]) expect(errorsOf({ time }).time, time).toBeUndefined();
  });

  it("allows any time on a future date, including early morning", () => {
    expect(errorsOf({ date: "2026-12-03", time: "00:00" }).time).toBeUndefined();
  });

  it("for today requires a time strictly later than the current IST minute", () => {
    // NOW is 10:30:00 IST.
    expect(errorsOf({ date: "2026-12-02", time: "09:00" }).time).toMatch(/later than the current time/);
    expect(errorsOf({ date: "2026-12-02", time: "10:29" }).time).toMatch(/later than/);
    expect(errorsOf({ date: "2026-12-02", time: "10:30" }).time).toMatch(/later than/);
    expect(errorsOf({ date: "2026-12-02", time: "10:31" }).time).toBeUndefined();
  });

  it("ignores seconds: 10:30:59 IST still blocks 10:30 and allows 10:31", () => {
    const now = new Date("2026-12-02T05:00:59Z");
    expect(errorsOf({ date: "2026-12-02", time: "10:30" }, now).time).toMatch(/later than/);
    expect(errorsOf({ date: "2026-12-02", time: "10:31" }, now).time).toBeUndefined();
  });

  it("blocks every time late on the last minute of the day, allows none for today", () => {
    const now = new Date("2026-12-02T18:29:00Z"); // 23:59 IST
    expect(errorsOf({ date: "2026-12-02", time: "23:59" }, now).time).toMatch(/later than/);
  });

  it("does not report a time-in-the-past error when the date itself is invalid", () => {
    expect(errorsOf({ date: "2026-12-01", time: "01:00" }).time).toBeUndefined();
  });
});

describe("flexible timing", () => {
  it("accepts 30, 60 and 120 minute windows when flexible", () => {
    for (const w of [30, 60, 120]) expect(errorsOf({ flexible: true, flexWindow: w }).flexWindow, String(w)).toBeUndefined();
  });

  it("rejects other windows only when flexible is on", () => {
    expect(errorsOf({ flexible: true, flexWindow: 45 }).flexWindow).toBe("Choose how flexible your timing is.");
    expect(errorsOf({ flexible: false, flexWindow: 45 }).flexWindow).toBeUndefined();
  });
});

describe("travellers (including you)", () => {
  it(`accepts 1..${MAX_TRAVELLERS}`, () => {
    for (let n = 1; n <= MAX_TRAVELLERS; n++) expect(errorsOf({ travellers: n }).travellers, String(n)).toBeUndefined();
  });

  it.each([0, -1, 7, 2.5, Number.NaN])("rejects %s", (n) => {
    expect(errorsOf({ travellers: n }).travellers).toBe("Choose between 1 and 6 students.");
  });
});

describe("notes", () => {
  it("is optional and capped at 300 characters", () => {
    expect(errorsOf({ notes: "" }).notes).toBeUndefined();
    expect(errorsOf({ notes: "n".repeat(300) }).notes).toBeUndefined();
    expect(errorsOf({ notes: "n".repeat(301) }).notes).toBe("Notes must be 300 characters or fewer.");
  });
});

describe("error reporting", () => {
  it("returns one message per field for an empty form", () => {
    const r = validateTravelIntention({ ...defaultValues }, NOW);
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(r.errors).sort()).toEqual(["date", "time", "to"]);
  });
});
