import type { GtmContextForContent } from "../types.js";
import { loadPrompt } from "@majico-xyz/llm";

export { loadPrompt };

/**
 * Build a GTM context block string for inclusion in content-strategy prompts.
 */
export function buildGtmBlock(gtm: GtmContextForContent): string {
  return [
    "",
    "GTM context (align content with this):",
    `- Target market: ${gtm.targetMarket.slice(0, 500)}`,
    `- Positioning: ${gtm.positioning.slice(0, 500)}`,
    `- Primary channel: ${gtm.primaryChannel}`,
    gtm.supportingChannels && gtm.supportingChannels.length
      ? `- Supporting channels: ${gtm.supportingChannels.join(", ")}`
      : "",
    gtm.primaryMessage
      ? `- Primary message: ${gtm.primaryMessage.slice(0, 300)}`
      : "",
    `- Repurposing tactics: ${gtm.contentEngineFocus.join(", ")}`,
    gtm.jtbdSummary
      ? `- JTBD summary (keep posts anchored in this job): ${gtm.jtbdSummary.slice(0, 600)}`
      : "",
    "",
  ].join("\n");
}
