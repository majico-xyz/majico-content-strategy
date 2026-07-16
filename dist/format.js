/**
 * Formatting helpers for Content Strategy UI.
 */
/**
 * Format content pillars into the newline-separated string expected by `EditableText`.
 * Accepts unknown input to be robust against transient undefined/null states.
 */
export function formatPillarsText(pillars) {
    return (Array.isArray(pillars) ? pillars : [])
        .filter((p) => typeof p === "string")
        .map((p) => p.trim())
        .filter(Boolean)
        .join("\n");
}
