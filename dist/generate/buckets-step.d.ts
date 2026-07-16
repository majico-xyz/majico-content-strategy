import type OpenAI from "openai";
import type { ContentBucket } from "../types.js";
/**
 * Optional buckets step — only receives topic research; pillars/cadence/tone do not.
 */
export declare function runBucketsStep(client: OpenAI, modelName: string, brandBrief: string, focusStr: string, gtmBlock: string, pillarsFinal: string[], opts?: {
    topicResearch?: string;
    jtbdSummary?: string;
}): Promise<ContentBucket[] | undefined>;
