import { projectName } from "../constants/branding";
import { absoluteUrl, siteOrigin } from "./siteUrl";
import { JsonLd } from "./JsonLd";

/** Organization + WebSite once per storefront shell. */
export function GlobalStructuredData() {
  const origin = siteOrigin();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: projectName,
        url: origin || absoluteUrl("/"),
      },
      {
        "@type": "WebSite",
        name: projectName,
        url: absoluteUrl("/"),
      },
    ],
  };
  return <JsonLd data={data} />;
}
