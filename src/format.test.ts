import { describe, it, expect } from "vitest";
import { formatPillarsText } from "./format.js";

describe("formatPillarsText", () => {
  it("returns empty string for nullish/invalid input", () => {
    expect(formatPillarsText(undefined)).toBe("");
    expect(formatPillarsText(null)).toBe("");
    expect(formatPillarsText("x")).toBe("");
  });

  it("joins string pillars with newlines and trims", () => {
    expect(formatPillarsText(["  A  ", "B", "", "   ", 123])).toBe("A\nB");
  });
});
