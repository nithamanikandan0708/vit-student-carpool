import { describe, expect, it } from "vitest";
import { z } from "zod";

describe("smoke", () => {
  it("runs vitest with zod available", () => {
    expect(z.string().parse("ok")).toBe("ok");
  });
});
