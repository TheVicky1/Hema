// Schema.org JSON-LD builders for route-specific structured data (issue #270).
const SITE_URL = "https://hema-blood.vercel.app";

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "HEMA - Blood Donor Finder",
    url: `${SITE_URL}/`,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/donors?city={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

// Appends a <script type="application/ld+json"> to document.head and returns a
// function that removes it again. Pages return that function from useEffect.
export function injectJsonLd(schema, dataSchema, doc = globalThis.document) {
  const script = doc.createElement("script");
  script.type = "application/ld+json";
  script.setAttribute("data-schema", dataSchema);
  script.textContent = JSON.stringify(schema);
  doc.head.appendChild(script);
  return () => {
    script.remove();
  };
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "HEMA",
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/hema-logo.png`,
    description:
      "HEMA is a community blood donor finder that helps people locate verified blood donors by blood type and city.",
    sameAs: ["https://github.com/TheVicky1/Hema"],
  };
}
