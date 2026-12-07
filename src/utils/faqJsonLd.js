// Builds Schema.org FAQPage JSON-LD from the FAQ list rendered by
// HowItWorksPage, so the structured data is always a single source of
// truth with the visible questions and answers.
export function buildFaqJsonLd(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };
}
