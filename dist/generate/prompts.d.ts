import type { GtmContextForContent } from "../types.js";
import { loadPrompt } from "@majico-xyz/llm";
export { loadPrompt };
/**
 * Build a GTM context block string for inclusion in content-strategy prompts.
 */
export declare function buildGtmBlock(gtm: GtmContextForContent): string;
