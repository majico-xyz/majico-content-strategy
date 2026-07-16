/**
 * Content strategy types: pillars, buckets, cadence, post ideas with optional asset formats (carousel, single).
 */
/** Supported social channels for GTM + content strategy. */
export type SocialChannel = "LinkedIn" | "X" | "TikTok" | "Instagram" | "YouTube" | "Facebook" | "Blog";
/** Simple funnel stage labels for content buckets and calendar slots. */
export type FunnelStage = "TOFU" | "MOFU" | "BOFU";
/** Content mix category — drives the balanced distribution across the calendar. */
export type ContentMixCategory = "jtbd" | "gtm_strategy" | "social_tactics";
/** GTM context passed into content strategy so output adheres to one channel, one message, repurposing. */
export interface GtmContextForContent {
    targetMarket: string;
    positioning: string;
    /** Primary channel chosen in GTM (LinkedIn, X, TikTok, Instagram, YouTube, or Facebook). */
    primaryChannel: SocialChannel;
    /**
     * Optional supporting channels (up to 2) that complement the primary,
     * used only for additional context in prompts.
     */
    supportingChannels?: string[];
    /**
     * Optional compact JTBD summary (job performer, focus job, 1–2 stories,
     * and top success criteria) to keep content aligned with the JTBD canvas.
     * This should be a short paragraph, already truncated by the caller.
     */
    jtbdSummary?: string;
    primaryMessage?: string;
    contentEngineFocus: string[];
}
/** One repeatable content bucket that rolls up under a pillar. */
export interface ContentBucket {
    name: string;
    description: string;
    /** Exact pillar string this bucket rolls up into. */
    pillar: string;
    funnelStage: FunnelStage;
    /** Which content mix this bucket belongs to (jtbd / gtm_strategy / social_tactics). */
    mixCategory: ContentMixCategory;
    primaryChannels: SocialChannel[];
    exampleAngles: string[];
}
/** Post idea format: text-only, carousel (multiple slides), or single-image post. */
export type PostIdeaFormat = "text" | "carousel" | "single";
/** Single post idea (one slide): headline, body, CTA. */
export interface PostIdeaSingleFields {
    headline?: string;
    body?: string;
    cta?: string;
    /** Alternative: one combined copy string. */
    copy?: string;
}
/** One post idea: base fields plus optional format-specific fields for assets. */
export interface PostIdea {
    title: string;
    description: string;
    /**
     * Channel this idea is optimized for. Use a specific channel when clear,
     * or "Both" for cross-posted LinkedIn + X ideas.
     */
    channel: SocialChannel | "Both";
    week: number;
    /** Default "text". When "carousel" or "single", asset pipeline can generate visuals. */
    format?: PostIdeaFormat;
    /** For format "carousel": one string per slide (headline, bullets, or CTA). 3–7 slides. */
    slideCopy?: string[];
    /** For format "single": one slide's content. */
    single?: PostIdeaSingleFields;
}
export interface ContentStrategy {
    contentPillars: string[];
    cadence: {
        linkedin: string;
        x: string;
    };
    toneNotes: string;
    postIdeas: PostIdea[];
    /**
     * Optional: content buckets derived from pillars.
     * Older snapshots may not contain this field; treat as best-effort enrichment.
     */
    contentBuckets?: ContentBucket[];
    /**
     * Optional: extracted research topics from topic research (deduped).
     * Used for content strategy buckets and downloadable as an asset.
     */
    topicResearchTopics?: string[];
    /** Deep blog research dossiers (klaut API / search). */
    blogResearchDossiers?: unknown[];
    /** SEO blog opportunities derived from research. */
    blogOpportunities?: unknown[];
}
