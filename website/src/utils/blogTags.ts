/** Normalize API tags: trim, drop empties, dedupe (order preserved). */
export function normalizeBlogTags(tags: unknown): string[] {
  if (tags == null) return [];

  const pieces: string[] = [];

  if (Array.isArray(tags)) {
    for (const item of tags) {
      if (typeof item !== "string") continue;
      for (const part of item.split(",")) {
        const t = part.trim();
        if (t) pieces.push(t);
      }
    }
  } else if (typeof tags === "string") {
    for (const part of tags.split(",")) {
      const t = part.trim();
      if (t) pieces.push(t);
    }
  }

  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of pieces) {
    const key = t.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
}

/** Single-line label for metadata row (uppercase in CSS at call site). */
export function formatBlogTagsLine(tags: unknown, fallback = "Wellness", maxTags = 3): string {
  const list = normalizeBlogTags(tags);
  if (list.length === 0) return fallback;
  const shown = list.slice(0, maxTags);
  return shown.join(" · ");
}
