export declare const LOG_PREFIX = "[ContentStrategy]";
/**
 * Generous completion limits so reasoning models (e.g. gpt-5 with thinking) have
 * room for both reasoning_tokens and the actual JSON output.
 */
export declare const MAX_TOKENS: {
    readonly pillars: 16384;
    readonly cadence: 16384;
    readonly tone: 16384;
    readonly buckets: 16384;
    readonly ideas: 16384;
    readonly assetFormats: 16384;
};
