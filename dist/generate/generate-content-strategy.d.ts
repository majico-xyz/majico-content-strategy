/**
 * Generate content strategy (pillars, cadence, post ideas) from brand brief using LLM.
 * Split into sub-prompts: (1) frame = pillars + cadence + tone, (2) ideas = post list,
 * (3) when gtmContext = asset formats for 2–4 ideas.
 */
import type { ContentStrategy, GtmContextForContent } from "../types.js";
/**
 * Generate a content strategy from a brand brief. Uses three sub-prompts: frame
 * (pillars, cadence, tone), ideas (post list), and when gtmContext is provided,
 * asset-formats (carousel/single for 2–4 ideas). Returns null if API key missing or LLM fails.
 */
export declare function generateContentStrategy(brandBrief: string, focus?: string, gtmContext?: GtmContextForContent, opts?: {
    topicResearch?: string;
    jtbdSummary?: string;
}): Promise<ContentStrategy | null>;
