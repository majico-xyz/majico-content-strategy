/**
 * Normalize a raw content bucket object from the LLM into a validated ContentBucket.
 */
export function normalizeContentBucket(raw, pillars) {
    const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 120) : "";
    const description = typeof raw.description === "string"
        ? raw.description.trim().slice(0, 400)
        : "";
    if (!name || !description || pillars.length === 0)
        return null;
    let rawPillar = typeof raw.pillar === "string" ? raw.pillar.trim() : pillars[0];
    rawPillar = rawPillar.replace(/^\d+\.\s*/, "").trim();
    const pillarExact = pillars.find((p) => p.toLowerCase().trim() === rawPillar.toLowerCase().trim());
    const pillar = pillarExact ??
        pillars.find((p) => p.toLowerCase().includes(rawPillar.toLowerCase()) ||
            rawPillar.toLowerCase().includes(p.toLowerCase())) ??
        pillars[0];
    const allowedStages = ["TOFU", "MOFU", "BOFU"];
    const rawStage = typeof raw.funnelStage === "string"
        ? raw.funnelStage.toUpperCase().trim()
        : "TOFU";
    const funnelStage = allowedStages.includes(rawStage) ? rawStage : "TOFU";
    const allowedChannels = [
        "LinkedIn",
        "X",
        "TikTok",
        "Instagram",
        "YouTube",
        "Facebook",
        "Blog",
    ];
    const primaryChannels = Array.isArray(raw.primaryChannels)
        ? raw.primaryChannels
            .filter((c) => typeof c === "string")
            .map((c) => c.trim())
            .map((c) => allowedChannels.find((ac) => ac.toLowerCase() === c.toLowerCase()) ?? null)
            .filter((c) => c !== null)
            .slice(0, 3)
        : [];
    const channelsFinal = primaryChannels.length > 0 ? primaryChannels : ["LinkedIn"];
    const exampleAngles = Array.isArray(raw.exampleAngles)
        ? raw.exampleAngles
            .filter((s) => typeof s === "string")
            .map((s) => s.trim().slice(0, 200))
            .filter(Boolean)
            .slice(0, 5)
        : [];
    const allowedMix = [
        "jtbd",
        "gtm_strategy",
        "social_tactics",
    ];
    const rawMix = typeof raw.mixCategory === "string"
        ? raw.mixCategory.toLowerCase().trim()
        : "gtm_strategy";
    const mixCategory = allowedMix.includes(rawMix) ? rawMix : "gtm_strategy";
    return {
        name,
        description,
        pillar,
        funnelStage,
        mixCategory,
        primaryChannels: channelsFinal,
        exampleAngles,
    };
}
/**
 * Normalize a raw post-idea object from the LLM into a validated PostIdea.
 */
export function normalizePostIdea(p, index) {
    const title = typeof p.title === "string" ? p.title.slice(0, 200) : "Untitled";
    const description = typeof p.description === "string" ? p.description.slice(0, 500) : "";
    const allowedChannels = [
        "LinkedIn",
        "X",
        "TikTok",
        "Instagram",
        "YouTube",
        "Facebook",
    ];
    const rawChannel = typeof p.channel === "string" ? p.channel : undefined;
    const channel = (rawChannel && allowedChannels.includes(rawChannel)
        ? rawChannel
        : rawChannel === "Both"
            ? "Both"
            : "Both");
    const week = typeof p.week === "number" && p.week >= 1 && p.week <= 4 ? p.week : 1;
    const format = p.format === "carousel" || p.format === "single" ? p.format : "text";
    const slideCopy = Array.isArray(p.slideCopy)
        ? p.slideCopy
            .filter((s) => typeof s === "string")
            .map((s) => s.trim().slice(0, 500))
            .slice(0, 7)
        : undefined;
    const single = p.single && typeof p.single === "object"
        ? {
            headline: typeof p.single.headline === "string"
                ? p.single.headline.slice(0, 200)
                : undefined,
            body: typeof p.single.body === "string"
                ? p.single.body.slice(0, 800)
                : undefined,
            cta: typeof p.single.cta === "string"
                ? p.single.cta.slice(0, 100)
                : undefined,
            copy: typeof p.single.copy === "string"
                ? p.single.copy.slice(0, 500)
                : undefined,
        }
        : undefined;
    const idea = { title, description, channel, week };
    if (format !== "text")
        idea.format = format;
    if (slideCopy && slideCopy.length >= 3)
        idea.slideCopy = slideCopy;
    if (single && (single.headline || single.copy))
        idea.single = single;
    return idea;
}
