/** Detect URLs / link patterns we don't allow in public comments (client-side guard). */
const URL_OR_LINK_RE = new RegExp(
  [
    "https?:\\/\\/[^\\s<>\"']+",
    "www\\.[^\\s<>\"']+",
    "\\[[^\\]]*\\]\\(\\s*https?:\\/\\/",
    "\\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.(?:com|net|org|in|co\\.in|co|io|ly|me|info|biz|app|dev|gg|ru|tv|us)\\b",
    "\\b(?:t\\.co|bit\\.ly|tinyurl|goo\\.gl|ow\\.ly|is\\.gd)\\b",
  ].join("|"),
  "i",
);

function containsHtmlLike(text: string): boolean {
  return /<\/?[a-z][\s\S]*?>/i.test(text);
}

function escapeRegexTerm(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Strong language only; word-boundary match to limit false positives.
 * Extend this list in one place if your moderation needs change.
 */
const BLOCKED_TERMS = [
  "fuck",
  "fucker",
  "fucking",
  "shit",
  "shitty",
  "bitch",
  "bastard",
  "cunt",
  "dick",
  "cock",
  "piss",
  "slut",
  "whore",
  "nigger",
  "nigga",
  "retard",
  "rape",
  "nazi",
];

export type BlogCommentValidationResult =
  | { ok: true; text: string }
  | { ok: false; message: string };

const MIN_LEN = 2;
const MAX_LEN = 2000;

export function validateBlogComment(raw: string): BlogCommentValidationResult {
  const text = raw.trim();
  if (!text) {
    return { ok: false, message: "Write a comment before posting." };
  }
  if (text.length < MIN_LEN) {
    return { ok: false, message: `Comments must be at least ${MIN_LEN} characters.` };
  }
  if (text.length > MAX_LEN) {
    return { ok: false, message: `Comments must be ${MAX_LEN} characters or fewer.` };
  }
  if (containsHtmlLike(text)) {
    return { ok: false, message: "HTML tags aren’t allowed in comments." };
  }
  if (URL_OR_LINK_RE.test(text)) {
    return { ok: false, message: "Links and URLs aren’t allowed in comments." };
  }
  if (/\S+@\S+\.\S{2,}/.test(text)) {
    return { ok: false, message: "Email addresses aren’t allowed in comments." };
  }
  const lower = text.toLowerCase();
  for (const term of BLOCKED_TERMS) {
    const re = new RegExp(`\\b${escapeRegexTerm(term)}\\b`, "i");
    if (re.test(lower)) {
      return { ok: false, message: "This comment can’t be posted. Please remove inappropriate language." };
    }
  }
  return { ok: true, text };
}
