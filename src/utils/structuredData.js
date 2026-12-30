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
  // Like useDocumentTitle/useCanonicalUrl, stay a no-op in environments
  // (SSR, minimal fake DOMs in tests) without a usable document.head.
  if (!doc || typeof doc.createElement !== "function" || !doc.head || typeof doc.head.appendChild !== "function") {
    return () => {};
  }
  const script = doc.createElement("script");
  script.type = "application/ld+json";
  script.setAttribute("data-schema", dataSchema);
  script.textContent = JSON.stringify(schema);
  doc.head.appendChild(script);
  return () => {
    script.remove();
  };
}

export function buildDonorsPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "SearchResultsPage",
    name: "Find Blood Donors",
    url: `${SITE_URL}/donors`,
    description:
      "Search and filter available blood donors by blood group and city on HEMA.",
  };
}

export function buildBecomeDonorSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Become a Donor",
    url: `${SITE_URL}/become-donor`,
    description:
      "Register as a blood donor on HEMA and help patients in your community find you when they need blood.",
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
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: "https://github.com/TheVicky1/Hema/issues",
      availableLanguage: ["English", "Hindi", "Spanish"],
    },
    knowsAbout: [
      "Blood Donation",
      "ABO Blood Group Compatibility",
      "Emergency Donor Coordination",
    ],
    potentialAction: {
      "@type": "DonateAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/become-donor`,
        url: `${SITE_URL}/become-donor`,
      },
    },
  };
}
