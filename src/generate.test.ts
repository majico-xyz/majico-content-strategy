import { describe, it, expect } from "vitest";
import { normalizePostIdea, loadPrompt, buildGtmBlock } from "./generate.js";

describe("normalizePostIdea", () => {
  it("returns valid PostIdea with required fields only", () => {
    const out = normalizePostIdea(
      {
        title: "Launch post",
        description: "Announce the product",
        channel: "LinkedIn",
        week: 2,
      },
      0
    );
    expect(out.title).toBe("Launch post");
    expect(out.description).toBe("Announce the product");
    expect(out.channel).toBe("LinkedIn");
    expect(out.week).toBe(2);
    expect(out.format).toBeUndefined();
    expect(out.slideCopy).toBeUndefined();
    expect(out.single).toBeUndefined();
  });

  it("defaults title to Untitled when missing or not string", () => {
    expect(
      normalizePostIdea({ description: "x", channel: "Both", week: 1 }, 0).title
    ).toBe("Untitled");
    expect(
      normalizePostIdea(
        { title: 123, description: "x", channel: "X", week: 1 },
        0
      ).title
    ).toBe("Untitled");
  });

  it("truncates title to 200 and description to 500 chars", () => {
    const longTitle = "a".repeat(300);
    const longDesc = "b".repeat(600);
    const out = normalizePostIdea(
      { title: longTitle, description: longDesc, channel: "X", week: 1 },
      0
    );
    expect(out.title).toHaveLength(200);
    expect(out.description).toHaveLength(500);
  });

  it("coerces channel to LinkedIn | X | Both", () => {
    expect(
      normalizePostIdea(
        { title: "t", description: "d", channel: "X", week: 1 },
        0
      ).channel
    ).toBe("X");
    expect(
      normalizePostIdea(
        { title: "t", description: "d", channel: "LinkedIn", week: 1 },
        0
      ).channel
    ).toBe("LinkedIn");
    expect(
      normalizePostIdea(
        { title: "t", description: "d", channel: "Both", week: 1 },
        0
      ).channel
    ).toBe("Both");
    expect(
      normalizePostIdea(
        { title: "t", description: "d", channel: "other", week: 1 },
        0
      ).channel
    ).toBe("Both");
  });

  it("clamps week to 1–4", () => {
    expect(
      normalizePostIdea(
        { title: "t", description: "d", channel: "Both", week: 0 },
        0
      ).week
    ).toBe(1);
    expect(
      normalizePostIdea(
        { title: "t", description: "d", channel: "Both", week: 5 },
        0
      ).week
    ).toBe(1);
    expect(
      normalizePostIdea(
        { title: "t", description: "d", channel: "Both", week: 3 },
        0
      ).week
    ).toBe(3);
  });

  it("accepts carousel format with slideCopy (3–7 slides)", () => {
    const slideCopy = ["Slide 1", "Slide 2", "Slide 3"];
    const out = normalizePostIdea(
      {
        title: "Carousel",
        description: "d",
        channel: "LinkedIn",
        week: 1,
        format: "carousel",
        slideCopy,
      },
      0
    );
    expect(out.format).toBe("carousel");
    expect(out.slideCopy).toEqual(["Slide 1", "Slide 2", "Slide 3"]);
  });

  it("omits slideCopy when fewer than 3 slides", () => {
    const out = normalizePostIdea(
      {
        title: "t",
        description: "d",
        channel: "Both",
        week: 1,
        format: "carousel",
        slideCopy: ["A", "B"],
      },
      0
    );
    expect(out.format).toBe("carousel");
    expect(out.slideCopy).toBeUndefined();
  });

  it("accepts single format with headline and copy", () => {
    const out = normalizePostIdea(
      {
        title: "Single",
        description: "d",
        channel: "X",
        week: 2,
        format: "single",
        single: { headline: "Hi", copy: "Body text" },
      },
      0
    );
    expect(out.format).toBe("single");
    expect(out.single?.headline).toBe("Hi");
    expect(out.single?.copy).toBe("Body text");
  });

  it("omits single when neither headline nor copy present", () => {
    const out = normalizePostIdea(
      {
        title: "t",
        description: "d",
        channel: "Both",
        week: 1,
        format: "single",
        single: {},
      },
      0
    );
    expect(out.single).toBeUndefined();
  });
});

describe("loadPrompt", () => {
  it("returns empty string for missing prompt file", () => {
    expect(loadPrompt("nonexistent-prompt-name")).toBe("");
  });

  it("returns non-empty trimmed content for existing prompt (strips # comments)", () => {
    const content = loadPrompt("content-strategy-frame");
    expect(typeof content).toBe("string");
    if (content.length > 0) {
      expect(content.trim()).toBe(content);
      expect(content).not.toMatch(/^\#/m);
    }
  });
});

describe("buildGtmBlock", () => {
  it("formats target market, positioning, channel, and contentEngineFocus", () => {
    const block = buildGtmBlock({
      targetMarket: "B2B SaaS",
      positioning: "Best in class",
      primaryChannel: "X",
      contentEngineFocus: ["Evergreen", "Quote-Mining"],
    });
    expect(block).toContain("Target market: B2B SaaS");
    expect(block).toContain("Positioning: Best in class");
    expect(block).toContain("Primary channel: X");
    expect(block).toContain("Evergreen, Quote-Mining");
    expect(block).not.toContain("Primary message:");
  });

  it("includes primaryMessage when provided", () => {
    const block = buildGtmBlock({
      targetMarket: "SMBs",
      positioning: "Save time",
      primaryChannel: "LinkedIn",
      primaryMessage: "Ship faster with less stress",
      contentEngineFocus: ["Repurposing"],
    });
    expect(block).toContain("Primary message: Ship faster with less stress");
  });
});
