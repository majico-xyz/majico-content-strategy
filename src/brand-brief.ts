/**
 * Build a short brand brief string from project and product name for content strategy.
 * Used by push-notion and other callers that need full story + tones.
 */
export function buildBrandBrief(
  project: {
    brand_story?: string | null;
    competitive_positioning?: string | null;
    brand_tones?: unknown;
  },
  productName: string
): string {
  const parts: string[] = [`Product: ${productName}`];
  if (project.brand_story)
    parts.push(`Brand story: ${String(project.brand_story).trim()}`);
  if (project.competitive_positioning)
    parts.push(
      `Positioning: ${String(project.competitive_positioning).trim()}`
    );
  if (Array.isArray(project.brand_tones) && project.brand_tones.length > 0)
    parts.push(`Tone: ${(project.brand_tones as string[]).join(", ")}`);
  return parts.join("\n\n");
}

/**
 * Build minimal brand context for content strategy (ideas, buckets): archetypes +
 * positioning against competition. Keeps prompts short; tone is implied by archetypes.
 */
export function buildBrandContextForContent(
  project: {
    product_name?: string | null;
    primary_archetype?: string | null;
    secondary_archetype?: string | null;
    competitive_positioning?: string | null;
    top_competitors?: unknown;
  },
  productName: string
): string {
  const parts: string[] = [`Product: ${productName}`];
  const primary =
    typeof project.primary_archetype === "string"
      ? project.primary_archetype.trim()
      : "";
  const secondary =
    typeof project.secondary_archetype === "string"
      ? project.secondary_archetype.trim()
      : "";
  if (primary)
    parts.push(
      secondary
        ? `Archetypes: ${primary}, ${secondary}`
        : `Archetype: ${primary}`
    );
  if (project.competitive_positioning)
    parts.push(
      `Positioning against competition: ${String(
        project.competitive_positioning
      ).trim()}`
    );
  const competitors = project.top_competitors;
  if (Array.isArray(competitors) && competitors.length > 0) {
    const names = competitors
      .map((c) => (typeof c === "string" ? c : (c as { name?: string })?.name))
      .filter((n): n is string => typeof n === "string" && n.length > 0)
      .slice(0, 5);
    if (names.length > 0)
      parts.push(`Relevant competitors: ${names.join(", ")}`);
  }
  return parts.join("\n\n");
}
