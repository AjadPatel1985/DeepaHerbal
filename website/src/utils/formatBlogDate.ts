/** Blog byline style, e.g. "14 May 2026". */
export function formatBlogPublishedDate(value?: string | null): string {
  if (!value?.trim()) return "";
  const d = new Date(value.trim());
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
