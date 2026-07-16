import type OpenAI from "openai";
import { recordUsage } from "@majico-xyz/llm";
import { runLoggedChatCompletion } from "@majico-xyz/llm";
import { LOG_PREFIX } from "./constants.js";

/**
 * Strip optional ```json fences that some models add around JSON output,
 * then parse. Returns null on failure instead of throwing.
 */
export function parseJsonFromLLM(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(withoutFences) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Call OpenAI chat completion with JSON response format and record usage.
 */
export async function runJsonPrompt(
  client: OpenAI,
  content: string,
  maxTokens: number,
  modelName: string
): Promise<Record<string, unknown> | null> {
  const completion = await runLoggedChatCompletion({
    client,
    operation: "content_strategy",
    request: {
      model: modelName,
      messages: [{ role: "user", content }],
      response_format: { type: "json_object" },
      max_completion_tokens: maxTokens,
    },
  });

  recordUsage(
    completion.usage as
      | {
          prompt_tokens: number;
          completion_tokens: number;
          total_tokens?: number;
        }
      | undefined,
    "content_strategy",
    modelName
  );

  const raw = completion.content?.trim() ?? "";
  if (!raw) {
    console.warn(
      `${LOG_PREFIX} Empty LLM response for content-strategy step. Full response:`,
      JSON.stringify(completion.response, null, 2)
    );
    return null;
  }
  const parsed = parseJsonFromLLM(raw);
  if (!parsed) {
    console.warn(
      `${LOG_PREFIX} Failed to parse JSON for content-strategy step; raw response: ${raw}`
    );
  }
  return parsed;
}
