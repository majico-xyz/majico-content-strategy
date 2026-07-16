/**
 * Generate content strategy (pillars, cadence, post ideas) from brand brief using LLM.
 * Split into sub-prompts: (1) frame = pillars + cadence + tone, (2) ideas = post list,
 * (3) when gtmContext = asset formats for 2–4 ideas.
 */

import { logOpenAIError } from "@majico-xyz/llm";
import { resolveLlmRoute } from "@majico-xyz/llm";
import type { ContentStrategy, GtmContextForContent } from "../types.js";
import { LOG_PREFIX } from "./constants.js";
import { buildGtmBlock } from "./prompts.js";
import { runFrameStep } from "./frame-step.js";
import { runBucketsStep } from "./buckets-step.js";
import { runIdeasStep } from "./ideas-step.js";

/**
 * Generate a content strategy from a brand brief. Uses three sub-prompts: frame
 * (pillars, cadence, tone), ideas (post list), and when gtmContext is provided,
 * asset-formats (carousel/single for 2–4 ideas). Returns null if API key missing or LLM fails.
 */
export async function generateContentStrategy(
  brandBrief: string,
  focus?: string,
  gtmContext?: GtmContextForContent,
  opts?: { topicResearch?: string; jtbdSummary?: string }
): Promise<ContentStrategy | null> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    console.warn(`${LOG_PREFIX} OPENAI_API_KEY not set`);
    return null;
  }

  const route = resolveLlmRoute({
    operation: "content_strategy",
    requestedModel:
      process.env.OPENAI_CONTENT_STRATEGY_MODEL?.trim() || "gpt-5",
  });
  if (!route) {
    console.warn(`${LOG_PREFIX} No LLM route available (check OPENAI_API_KEY)`);
    return null;
  }
  const client = route.client;
  const routedModel = route.model;
  const focusStr = (focus ?? "").trim().slice(0, 500) || "No specific focus.";
  const gtmBlock = gtmContext ? buildGtmBlock(gtmContext) : "";

  if (opts?.topicResearch && opts.topicResearch.length > 0) {
    console.log(
      `${LOG_PREFIX} Topic research provided: ${opts.topicResearch.length} chars (injected into buckets step only)`
    );
  } else {
    console.log(
      `${LOG_PREFIX} No topic research provided; strategy from brief + GTM only`
    );
  }

  try {
    const frame = await runFrameStep(
      client,
      routedModel,
      brandBrief,
      focusStr,
      gtmBlock
    );
    if (!frame) return null;

    const pillarsFinal =
      frame.contentPillars.length >= 3
        ? frame.contentPillars
        : ["Product updates", "Tips", "Behind the scenes"];

    const contentBuckets = await runBucketsStep(
      client,
      routedModel,
      brandBrief,
      focusStr,
      gtmBlock,
      pillarsFinal,
      opts
    );

    const cadenceStr = `${frame.cadence.linkedin} LinkedIn, ${frame.cadence.x} X`;
    const postIdeas = await runIdeasStep(
      client,
      routedModel,
      brandBrief,
      focusStr,
      gtmBlock,
      pillarsFinal,
      frame.toneNotes,
      cadenceStr,
      gtmContext
    );
    if (!postIdeas) return null;

    return {
      contentPillars: pillarsFinal,
      cadence: frame.cadence,
      toneNotes: frame.toneNotes,
      postIdeas,
      ...(contentBuckets ? { contentBuckets } : {}),
    };
  } catch (err) {
    logOpenAIError(err, LOG_PREFIX);
    return null;
  }
}
