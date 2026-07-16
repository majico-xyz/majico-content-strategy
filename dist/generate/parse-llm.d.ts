import type OpenAI from "openai";
/**
 * Strip optional ```json fences that some models add around JSON output,
 * then parse. Returns null on failure instead of throwing.
 */
export declare function parseJsonFromLLM(raw: string): Record<string, unknown> | null;
/**
 * Call OpenAI chat completion with JSON response format and record usage.
 */
export declare function runJsonPrompt(client: OpenAI, content: string, maxTokens: number, modelName: string): Promise<Record<string, unknown> | null>;
