import { apiBaseUrl } from "../../config/api";

export type WebsiteHeroSlide = {
  _id?: string;
  image: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaHref: string;
  sortOrder?: number;
};

export async function getWebsiteHeroSlides(): Promise<WebsiteHeroSlide[]> {
  try {
    const res = await fetch(`${apiBaseUrl}/hero-slides`, { headers: { Accept: "application/json" } });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: { slides?: unknown } };
    const slides = json.data?.slides;
    return Array.isArray(slides) ? (slides as WebsiteHeroSlide[]) : [];
  } catch {
    return [];
  }
}
