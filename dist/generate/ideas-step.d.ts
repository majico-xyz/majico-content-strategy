import type OpenAI from "openai";
import type { GtmContextForContent, PostIdea } from "../types.js";
/**
 * Run post-ideas LLM step and optionally expand 2–4 ideas into carousel/single formats.
 */
export declare function runIdeasStep(client: OpenAI, modelName: string, brandBrief: string, focusStr: string, gtmBlock: string, pillarsFinal: string[], toneNotes: string, cadenceStr: string, gtmContext?: GtmContextForContent): Promise<PostIdea[] | null>;
