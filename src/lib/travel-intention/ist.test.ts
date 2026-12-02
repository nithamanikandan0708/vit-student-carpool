import { describe, expect, it } from "vitest";
import { formatDate, formatTime12, isValidDateString, isValidTimeString, istNow, timeToMinutes } from "./ist";

describe("istNow", () => {
  it("converts UTC instants to the IST calendar date and minutes", () => {
    expect(istNow(new Date("2026-12-02T05:00:00Z"))).toEqual({ date: "2026-12-02", minutes: 10 * 60 + 30 });
  });

  it("rolls over at IST midnight (18:30 UTC), not UTC midnight", () => {
    expect(istNow(new Date("2026-12-02T18:29:59Z"))).toEqual({ date: "2026-12-02", minutes: 23 * 60 + 59 });
    expect(istNow(new Date("2026-12-02T18:30:00Z"))).toEqual({ date: "2026-12-03", minutes: 0 });
  });

  it("does not roll over at UTC midnight", () => {
    // 2026-12-02T00:00Z is 05:30 IST on the same date.
    expect(istNow(new Date("2026-12-02T00:00:00Z"))).toEqual({ date: "2026-12-02", minutes: 5 * 60 + 30 });
  });

  it("handles year rollover", () => {
    expect(istNow(new Date("2026-12-31T18:30:00Z")).date).toBe("2027-01-01");
  });
});

describe("isValidDateString", () => {
  it.each(["2026-12-02", "2028-02-29", "2026-01-31"])("accepts %s", (v) => expect(isValidDateString(v)).toBe(true));
  it.each(["2026-02-30", "2027-02-29", "2026-13-01", "2026-00-10", "2026-12-32", "26-12-02", "2026/12/02", "", "2026-1-2"])(
    "rejects %j",
    (v) => expect(isValidDateString(v)).toBe(false),
  );
});

describe("isValidTimeString", () => {
  it.each(["00:00", "09:05", "12:00", "23:59"])("accepts %s", (v) => expect(isValidTimeString(v)).toBe(true));
  it.each(["24:00", "12:60", "9:30", "09:5", "09:30:00", "ab:cd", ""])("rejects %j", (v) => expect(isValidTimeString(v)).toBe(false));
});

describe("formatting", () => {
  it.each([
    ["00:00", "12:00 AM"],
    ["00:05", "12:05 AM"],
    ["09:30", "9:30 AM"],
    ["12:00", "12:00 PM"],
    ["18:05", "6:05 PM"],
    ["23:59", "11:59 PM"],
  ])("formatTime12(%s) = %s", (input, out) => expect(formatTime12(input)).toBe(out));

  it("formats date-only values without timezone drift", () => {
    expect(formatDate("2026-12-05")).toBe("Sat, 5 Dec 2026");
    expect(formatDate("2027-01-01")).toBe("Fri, 1 Jan 2027");
  });

  it("timeToMinutes", () => {
    expect(timeToMinutes("00:00")).toBe(0);
    expect(timeToMinutes("10:31")).toBe(631);
  });
});
