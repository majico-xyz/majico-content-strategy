import type { ContentBucket, PostIdea } from "../types.js";
/**
 * Normalize a raw content bucket object from the LLM into a validated ContentBucket.
 */
export declare function normalizeContentBucket(raw: Record<string, unknown>, pillars: string[]): ContentBucket | null;
/**
 * Normalize a raw post-idea object from the LLM into a validated PostIdea.
 */
export declare function normalizePostIdea(p: Record<string, unknown>, index: number): PostIdea;
