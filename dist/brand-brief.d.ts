/**
 * Build a short brand brief string from project and product name for content strategy.
 * Used by push-notion and other callers that need full story + tones.
 */
export declare function buildBrandBrief(project: {
    brand_story?: string | null;
    competitive_positioning?: string | null;
    brand_tones?: unknown;
}, productName: string): string;
/**
 * Build minimal brand context for content strategy (ideas, buckets): archetypes +
 * positioning against competition. Keeps prompts short; tone is implied by archetypes.
 */
export declare function buildBrandContextForContent(project: {
    product_name?: string | null;
    primary_archetype?: string | null;
    secondary_archetype?: string | null;
    competitive_positioning?: string | null;
    top_competitors?: unknown;
}, productName: string): string;
