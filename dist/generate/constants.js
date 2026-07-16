export const LOG_PREFIX = "[ContentStrategy]";
/**
 * Generous completion limits so reasoning models (e.g. gpt-5 with thinking) have
 * room for both reasoning_tokens and the actual JSON output.
 */
export const MAX_TOKENS = {
    pillars: 16384,
    cadence: 16384,
    tone: 16384,
    buckets: 16384,
    ideas: 16384,
    assetFormats: 16384,
};
