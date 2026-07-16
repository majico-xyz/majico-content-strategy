import type OpenAI from "openai";
import type { ContentBucket } from "../types.js";
import { LOG_PREFIX, MAX_TOKENS } from "./constants.js";
import { loadPrompt } from "./prompts.js";
import { runJsonPrompt } from "./parse-llm.js";
import { normalizeContentBucket } from "./normalize.js";

/**
 * Optional buckets step — only receives topic research; pillars/cadence/tone do not.
 */
export async function runBucketsStep(
  client: OpenAI,
  modelName: string,
  brandBrief: string,
  focusStr: string,
  gtmBlock: string,
  pillarsFinal: string[],
  opts?: { topicResearch?: string; jtbdSummary?: string }
): Promise<ContentBucket[] | undefined> {
  const bucketsTemplate = loadPrompt("content-strategy-buckets");
  if (!bucketsTemplate || pillarsFinal.length === 0) return undefined;

  try {
    const topicResearchInjected =
      opts?.topicResearch?.slice(0, 3000) || "No topic research available.";
    if (opts?.topicResearch && opts.topicResearch.length > 0) {
      console.log(
        `${LOG_PREFIX} Buckets step: injecting topic research (${Math.min(opts.topicResearch.length, 3000)} chars)`
      );
    }
    const contentPillarsBlock = pillarsFinal
      .map((p, i) => `${i + 1}. ${p}`)
      .join("\n");
    const bucketsContent = bucketsTemplate
      .replace(/\{\{brandBrief\}\}/g, brandBrief.slice(0, 4000))
      .replace(/\{\{focus\}\}/g, focusStr)
      .replace(/\{\{gtmBlock\}\}/g, gtmBlock)
      .replace(/\{\{contentPillars\}\}/g, contentPillarsBlock)
      .replace(/\{\{topicResearch\}\}/g, topicResearchInjected)
      .replace(
        /\{\{jtbdCanvas\}\}/g,
        opts?.jtbdSummary?.slice(0, 1500) || "No JTBD context available."
      );
    const bucketsParsed = await runJsonPrompt(
      client,
      bucketsContent,
      MAX_TOKENS.buckets,
      modelName
    );
    if (bucketsParsed && Array.isArray(bucketsParsed.contentBuckets)) {
      const rawBuckets = bucketsParsed.contentBuckets as unknown as Record<
        string,
        unknown
      >[];
      const normalized = rawBuckets
        .filter((b) => b && typeof b === "object")
        .map((b) => normalizeContentBucket(b, pillarsFinal))
        .filter((b): b is ContentBucket => b !== null);
      if (normalized.length > 0) return normalized;
    }
  } catch {
    // Buckets are best-effort enrichment; ignore failures.
  }
  return undefined;
}
