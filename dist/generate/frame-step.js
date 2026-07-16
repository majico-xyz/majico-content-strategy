import { LOG_PREFIX, MAX_TOKENS } from "./constants.js";
import { loadPrompt } from "./prompts.js";
import { runJsonPrompt } from "./parse-llm.js";
function parseCadence(parsed) {
    return parsed?.cadence &&
        typeof parsed.cadence === "object" &&
        "linkedin" in parsed.cadence &&
        "x" in parsed.cadence
        ? {
            linkedin: String(parsed.cadence.linkedin ?? ""),
            x: String(parsed.cadence.x ?? ""),
        }
        : { linkedin: "2x per week", x: "3x per week" };
}
function parsePillars(parsed) {
    return Array.isArray(parsed?.contentPillars)
        ? parsed.contentPillars.filter((p) => typeof p === "string")
        : [];
}
function fillPromptTemplate(template, brandBrief, focusStr, gtmBlock) {
    return template
        .replace(/\{\{brandBrief\}\}/g, brandBrief.slice(0, 4000))
        .replace(/\{\{focus\}\}/g, focusStr)
        .replace(/\{\{gtmBlock\}\}/g, gtmBlock);
}
/**
 * Run pillars + cadence + tone LLM steps (atomistic or legacy combined prompts).
 */
export async function runFrameStep(client, modelName, brandBrief, focusStr, gtmBlock) {
    const pillarsTemplate = loadPrompt("content-strategy-pillars");
    const cadenceTemplate = loadPrompt("content-strategy-cadence");
    const toneTemplate = loadPrompt("content-strategy-tone");
    const cadenceToneTemplate = loadPrompt("content-strategy-cadence-tone");
    const useAtomisticSplit = pillarsTemplate.length > 0 &&
        cadenceTemplate.length > 0 &&
        toneTemplate.length > 0;
    let contentPillars;
    let cadence;
    let toneNotes;
    if (useAtomisticSplit) {
        const pillarsParsed = await runJsonPrompt(client, fillPromptTemplate(pillarsTemplate, brandBrief, focusStr, gtmBlock), MAX_TOKENS.pillars, modelName);
        contentPillars = parsePillars(pillarsParsed);
        const cadenceParsed = await runJsonPrompt(client, fillPromptTemplate(cadenceTemplate, brandBrief, focusStr, gtmBlock), MAX_TOKENS.cadence, modelName);
        cadence = parseCadence(cadenceParsed);
        const toneParsed = await runJsonPrompt(client, fillPromptTemplate(toneTemplate, brandBrief, focusStr, gtmBlock), MAX_TOKENS.tone, modelName);
        toneNotes =
            typeof toneParsed?.toneNotes === "string" ? toneParsed.toneNotes : "";
    }
    else {
        const frameTemplate = loadPrompt("content-strategy-frame");
        if (cadenceToneTemplate.length > 0) {
            const pillarsParsed = await runJsonPrompt(client, fillPromptTemplate(pillarsTemplate, brandBrief, focusStr, gtmBlock), MAX_TOKENS.pillars, modelName);
            contentPillars = parsePillars(pillarsParsed);
            const cadenceToneParsed = await runJsonPrompt(client, fillPromptTemplate(cadenceToneTemplate, brandBrief, focusStr, gtmBlock), MAX_TOKENS.cadence + MAX_TOKENS.tone, modelName);
            cadence = parseCadence(cadenceToneParsed);
            toneNotes =
                typeof cadenceToneParsed?.toneNotes === "string"
                    ? cadenceToneParsed.toneNotes
                    : "";
        }
        else {
            if (!frameTemplate) {
                console.warn(`${LOG_PREFIX} content-strategy-frame prompt missing`);
                return null;
            }
            const frameParsed = await runJsonPrompt(client, fillPromptTemplate(frameTemplate, brandBrief, focusStr, gtmBlock), MAX_TOKENS.pillars + MAX_TOKENS.cadence + MAX_TOKENS.tone, modelName);
            contentPillars = parsePillars(frameParsed);
            cadence = parseCadence(frameParsed);
            toneNotes =
                typeof frameParsed?.toneNotes === "string" ? frameParsed.toneNotes : "";
        }
    }
    return { contentPillars, cadence, toneNotes };
}
