import type OpenAI from "openai";
import { LOG_PREFIX, MAX_TOKENS } from "./constants.js";
import { loadPrompt } from "./prompts.js";
import { runJsonPrompt } from "./parse-llm.js";

export type FrameStepResult = {
  contentPillars: string[];
  cadence: { linkedin: string; x: string };
  toneNotes: string;
};

function parseCadence(parsed: Record<string, unknown> | null): {
  linkedin: string;
  x: string;
} {
  return parsed?.cadence &&
    typeof parsed.cadence === "object" &&
    "linkedin" in parsed.cadence &&
    "x" in parsed.cadence
    ? {
        linkedin: String(
          (parsed.cadence as { linkedin?: string }).linkedin ?? ""
        ),
        x: String((parsed.cadence as { x?: string }).x ?? ""),
      }
    : { linkedin: "2x per week", x: "3x per week" };
}

function parsePillars(parsed: Record<string, unknown> | null): string[] {
  return Array.isArray(parsed?.contentPillars)
    ? (parsed.contentPillars as unknown[]).filter(
        (p): p is string => typeof p === "string"
      )
    : [];
}

function fillPromptTemplate(
  template: string,
  brandBrief: string,
  focusStr: string,
  gtmBlock: string
): string {
  return template
    .replace(/\{\{brandBrief\}\}/g, brandBrief.slice(0, 4000))
    .replace(/\{\{focus\}\}/g, focusStr)
    .replace(/\{\{gtmBlock\}\}/g, gtmBlock);
}

/**
 * Run pillars + cadence + tone LLM steps (atomistic or legacy combined prompts).
 */
export async function runFrameStep(
  client: OpenAI,
  modelName: string,
  brandBrief: string,
  focusStr: string,
  gtmBlock: string
): Promise<FrameStepResult | null> {
  const pillarsTemplate = loadPrompt("content-strategy-pillars");
  const cadenceTemplate = loadPrompt("content-strategy-cadence");
  const toneTemplate = loadPrompt("content-strategy-tone");
  const cadenceToneTemplate = loadPrompt("content-strategy-cadence-tone");
  const useAtomisticSplit =
    pillarsTemplate.length > 0 &&
    cadenceTemplate.length > 0 &&
    toneTemplate.length > 0;

  let contentPillars: string[];
  let cadence: { linkedin: string; x: string };
  let toneNotes: string;

  if (useAtomisticSplit) {
    const pillarsParsed = await runJsonPrompt(
      client,
      fillPromptTemplate(pillarsTemplate, brandBrief, focusStr, gtmBlock),
      MAX_TOKENS.pillars,
      modelName
    );
    contentPillars = parsePillars(pillarsParsed);

    const cadenceParsed = await runJsonPrompt(
      client,
      fillPromptTemplate(cadenceTemplate, brandBrief, focusStr, gtmBlock),
      MAX_TOKENS.cadence,
      modelName
    );
    cadence = parseCadence(cadenceParsed);

    const toneParsed = await runJsonPrompt(
      client,
      fillPromptTemplate(toneTemplate, brandBrief, focusStr, gtmBlock),
      MAX_TOKENS.tone,
      modelName
    );
    toneNotes =
      typeof toneParsed?.toneNotes === "string" ? toneParsed.toneNotes : "";
  } else {
    const frameTemplate = loadPrompt("content-strategy-frame");

    if (cadenceToneTemplate.length > 0) {
      const pillarsParsed = await runJsonPrompt(
        client,
        fillPromptTemplate(pillarsTemplate, brandBrief, focusStr, gtmBlock),
        MAX_TOKENS.pillars,
        modelName
      );
      contentPillars = parsePillars(pillarsParsed);

      const cadenceToneParsed = await runJsonPrompt(
        client,
        fillPromptTemplate(cadenceToneTemplate, brandBrief, focusStr, gtmBlock),
        MAX_TOKENS.cadence + MAX_TOKENS.tone,
        modelName
      );
      cadence = parseCadence(cadenceToneParsed);
      toneNotes =
        typeof cadenceToneParsed?.toneNotes === "string"
          ? cadenceToneParsed.toneNotes
          : "";
    } else {
      if (!frameTemplate) {
        console.warn(`${LOG_PREFIX} content-strategy-frame prompt missing`);
        return null;
      }
      const frameParsed = await runJsonPrompt(
        client,
        fillPromptTemplate(frameTemplate, brandBrief, focusStr, gtmBlock),
        MAX_TOKENS.pillars + MAX_TOKENS.cadence + MAX_TOKENS.tone,
        modelName
      );
      contentPillars = parsePillars(frameParsed);
      cadence = parseCadence(frameParsed);
      toneNotes =
        typeof frameParsed?.toneNotes === "string" ? frameParsed.toneNotes : "";
    }
  }

  return { contentPillars, cadence, toneNotes };
}
