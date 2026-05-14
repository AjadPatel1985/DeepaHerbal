import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

import { projectName } from "../constants/branding";
import { siteOrigin } from "./siteUrl";
import { truncateMeta } from "./truncateMeta";

const DEFAULT_OG_PATH = "/images/hero-wellness.svg";

export type SeoProps = {
  title: string;
  description: string;
  /** Defaults to current path + search */
  canonicalPath?: string;
  noindex?: boolean;
  ogType?: "website" | "article" | "product";
  /** Absolute URL, or site-root path starting with `/` */
  ogImage?: string | null;
};

function resolveOgImage(ogImage: string | null | undefined, origin: string): string {
  const fallback = origin ? `${origin}${DEFAULT_OG_PATH}` : DEFAULT_OG_PATH;
  const raw = (ogImage ?? "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  if (!origin) return raw.startsWith("/") ? raw : `/${raw}`;
  return `${origin}${raw.startsWith("/") ? raw : `/${raw}`}`;
}

export function Seo({ title, description, canonicalPath, noindex, ogType = "website", ogImage }: SeoProps) {
  const location = useLocation();
  const path = canonicalPath ?? `${location.pathname}${location.search}`;
  const origin = siteOrigin();
  const canonicalHref = origin
    ? `${origin}${path.startsWith("/") ? path : `/${path}`}`
    : undefined;
  const fullTitle = title.includes(projectName) ? title : `${title} | ${projectName}`;
  const desc = truncateMeta(description);
  const ogImageAbs = resolveOgImage(ogImage ?? null, origin);

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow" />
      )}
      {canonicalHref ? <link rel="canonical" href={canonicalHref} /> : null}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      {canonicalHref ? <meta property="og:url" content={canonicalHref} /> : null}
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={ogImageAbs} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={ogImageAbs} />
    </Helmet>
  );
}
