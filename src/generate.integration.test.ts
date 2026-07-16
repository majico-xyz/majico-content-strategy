import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { PathLike } from "node:fs";

const mockCreate = vi.fn();
vi.mock("openai", () => ({
  default: class MockOpenAI {
    chat = {
      completions: {
        create: mockCreate,
      },
    };
  },
}));
vi.mock("@/lib/llm/usage", () => ({
  recordUsage: vi.fn(),
  logOpenAIError: vi.fn(),
  getUsageContext: vi.fn(() => undefined),
}));
vi.mock("@/lib/llm/rate-limit", () => ({
  withAiRateLimit: <T>(fn: () => Promise<T>) => fn(),
}));
vi.mock("node:fs", async (importOriginal) => {
  const orig = (await importOriginal()) as typeof import("node:fs");
  const isPromptPath = (p: PathLike) => {
    const s = String(p);
    return s.includes("content-strategy") && s.endsWith(".txt");
  };
  return {
    ...orig,
    existsSync: (p: PathLike) =>
      isPromptPath(p) || (orig.existsSync as (p: PathLike) => boolean)(p),
    readFileSync: (p: PathLike, ...args: unknown[]) =>
      isPromptPath(p)
        ? "Return valid JSON only."
        : (orig.readFileSync as (p: PathLike, ...a: unknown[]) => string)(
            p,
            ...args
          ),
  };
});

describe("generateContentStrategy (integration)", () => {
  beforeEach(() => {
    mockCreate.mockReset();
    vi.stubEnv("OPENAI_API_KEY", "sk-test-key");
    vi.stubEnv("LLM_PROVIDER", "openai");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns null when OPENAI_API_KEY is missing", async () => {
    vi.unstubAllEnvs();
    delete process.env.OPENAI_API_KEY;
    const { generateContentStrategy } = await import("./generate");
    const result = await generateContentStrategy("Brief");
    expect(result).toBeNull();
  });

  it("returns strategy when prompts exist and OpenAI returns valid JSON", async () => {
    const pillarsJson = JSON.stringify({
      contentPillars: ["P1", "P2", "P3"],
    });
    const cadenceJson = JSON.stringify({
      cadence: { linkedin: "2/week", x: "3/week" },
    });
    const toneJson = JSON.stringify({
      toneNotes: "Professional",
    });
    const ideasJson = JSON.stringify({
      postIdeas: [
        {
          title: "Launch",
          description: "Announce",
          channel: "LinkedIn",
          week: 1,
        },
      ],
    });
    const bucketsJson = JSON.stringify({ contentBuckets: [] });
    mockCreate
      .mockResolvedValueOnce({
        choices: [{ message: { content: pillarsJson } }],
        usage: { prompt_tokens: 10, completion_tokens: 20 },
      })
      .mockResolvedValueOnce({
        choices: [{ message: { content: cadenceJson } }],
        usage: { prompt_tokens: 10, completion_tokens: 25 },
      })
      .mockResolvedValueOnce({
        choices: [{ message: { content: toneJson } }],
        usage: { prompt_tokens: 10, completion_tokens: 20 },
      })
      .mockResolvedValueOnce({
        choices: [{ message: { content: bucketsJson } }],
        usage: { prompt_tokens: 10, completion_tokens: 15 },
      })
      .mockResolvedValueOnce({
        choices: [{ message: { content: ideasJson } }],
        usage: { prompt_tokens: 10, completion_tokens: 30 },
      });

    const { generateContentStrategy } = await import("./generate");
    const result = await generateContentStrategy("Our product helps teams.");
    expect(result).not.toBeNull();
    expect(result!.contentPillars).toEqual(["P1", "P2", "P3"]);
    expect(result!.postIdeas).toHaveLength(1);
    expect(result!.postIdeas[0].title).toBe("Launch");
  });
});
