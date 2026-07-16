import type OpenAI from "openai";
import type { GtmContextForContent, PostIdea } from "../types.js";
import { LOG_PREFIX, MAX_TOKENS } from "./constants.js";
import { loadPrompt } from "./prompts.js";
import { runJsonPrompt } from "./parse-llm.js";
import { normalizePostIdea } from "./normalize.js";

/**
 * Run post-ideas LLM step and optionally expand 2–4 ideas into carousel/single formats.
 */
export async function runIdeasStep(
  client: OpenAI,
  modelName: string,
  brandBrief: string,
  focusStr: string,
  gtmBlock: string,
  pillarsFinal: string[],
  toneNotes: string,
  cadenceStr: string,
  gtmContext?: GtmContextForContent
): Promise<PostIdea[] | null> {
  const ideasTemplate = loadPrompt("content-strategy-ideas");
  if (!ideasTemplate) {
    console.warn(`${LOG_PREFIX} content-strategy-ideas prompt missing`);
    return null;
  }
  const ideasContent = ideasTemplate
    .replace(/\{\{brandBrief\}\}/g, brandBrief.slice(0, 4000))
    .replace(/\{\{focus\}\}/g, focusStr)
    .replace(/\{\{gtmBlock\}\}/g, gtmBlock)
    .replace(/\{\{contentPillars\}\}/g, pillarsFinal.join(", "))
    .replace(/\{\{toneNotes\}\}/g, toneNotes.slice(0, 600))
    .replace(/\{\{cadence\}\}/g, cadenceStr);
  const ideasParsed = await runJsonPrompt(
    client,
    ideasContent,
    MAX_TOKENS.ideas,
    modelName
  );
  if (!ideasParsed) return null;

  let postIdeas: PostIdea[] = Array.isArray(ideasParsed.postIdeas)
    ? (ideasParsed.postIdeas as Record<string, unknown>[])
        .filter(
          (p): p is Record<string, unknown> =>
            p != null && typeof p === "object"
        )
        .map((p, i) => normalizePostIdea(p, i))
    : [];

  if (gtmContext && postIdeas.length > 0) {
    postIdeas = await expandAssetFormats(
      client,
      modelName,
      postIdeas,
      pillarsFinal,
      gtmBlock
    );
  }

  return postIdeas;
}

async function expandAssetFormats(
  client: OpenAI,
  modelName: string,
  postIdeas: PostIdea[],
  pillarsFinal: string[],
  gtmBlock: string
): Promise<PostIdea[]> {
  const assetTemplate = loadPrompt("content-strategy-asset-formats");
  if (!assetTemplate) return postIdeas;

  const postIdeasJson = JSON.stringify(
    postIdeas.slice(0, 12).map((p) => ({
      title: p.title,
      description: p.description,
      channel: p.channel,
      week: p.week,
    })),
    null,
    2
  );
  const assetContent = assetTemplate
    .replace(/\{\{postIdeasJson\}\}/g, postIdeasJson.slice(0, 3000))
    .replace(/\{\{contentPillars\}\}/g, pillarsFinal.join(", "))
    .replace(/\{\{gtmBlock\}\}/g, gtmBlock);
  const assetParsed = await runJsonPrompt(
    client,
    assetContent,
    MAX_TOKENS.assetFormats,
    modelName
  );
  if (!assetParsed || !Array.isArray(assetParsed.expandedIdeas)) {
    return postIdeas;
  }

  const expanded = (assetParsed.expandedIdeas as Record<string, unknown>[])
    .filter(
      (e): e is Record<string, unknown> => e != null && typeof e === "object"
    )
    .map((e) => normalizePostIdea(e, 0));
  const byTitle = new Map(
    expanded.map((e) => [e.title.toLowerCase().trim(), e])
  );
  return postIdeas.map((idea) => {
    const match = byTitle.get(idea.title.toLowerCase().trim());
    if (match) {
      byTitle.delete(idea.title.toLowerCase().trim());
      return match;
    }
    return idea;
  });
}
