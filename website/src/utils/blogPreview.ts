import type { WebsiteBlogPost } from "../services/storefront/blogService";
import { normalizeBlogTags } from "./blogTags";

function isLikelyHtml(s: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(s);
}

function stripTagsLoose(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Short plain text for blog cards (listing / home). Uses excerpt, then meta description,
 * then a short strip of body when `content` is present on the post object.
 */
export function blogListPreviewText(post: WebsiteBlogPost, maxLength = 200): string {
  const cap = (s: string) => {
    const t = s.replace(/\s+/g, " ").trim();
    if (t.length <= maxLength) return t;
    return `${t.slice(0, maxLength).trimEnd()}…`;
  };

  const excerpt = (post.excerpt ?? "").trim();
  if (excerpt) return cap(excerpt);

  const meta = (post.metaDescription ?? "").trim();
  if (meta) return cap(meta);

  const raw = (post.content ?? "").trim();
  if (raw) {
    const plain = isLikelyHtml(raw) ? stripTagsLoose(raw) : raw;
    if (plain) return cap(plain);
  }

  const tags = normalizeBlogTags(post.tags);
  const tag = tags[0];
  if (tag) {
    const topic = tags.length > 1 ? `${tag} and related topics` : tag.toLowerCase();
    return `Practical notes on ${topic}—read the full article for details.`;
  }

  return "Wellness tips and guidance—open the article to read more.";
}
