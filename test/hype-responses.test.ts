import { describe, expect, it } from "vitest";
import { hypeResponses } from "../src/helpers/hype-responses.ts";

describe("hypeResponses", () => {
  it("is a non-empty list of strings", () => {
    expect(hypeResponses.length).toBeGreaterThan(0);
    for (const r of hypeResponses) expect(typeof r).toBe("string");
  });
});
