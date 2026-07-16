import type OpenAI from "openai";
export type FrameStepResult = {
    contentPillars: string[];
    cadence: {
        linkedin: string;
        x: string;
    };
    toneNotes: string;
};
/**
 * Run pillars + cadence + tone LLM steps (atomistic or legacy combined prompts).
 */
export declare function runFrameStep(client: OpenAI, modelName: string, brandBrief: string, focusStr: string, gtmBlock: string): Promise<FrameStepResult | null>;
