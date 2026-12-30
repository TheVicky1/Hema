# HEMA - SEO and Structured Data Guide

HEMA is a single-page app: every route is served from the same [`index.html`](../index.html). The tags in that file describe the home page, and each page corrects them after it mounts. This guide lists the parts involved and what to do when you add a page.

| What | Where |
|---|---|
| Default title, description, social tags and `WebApplication` JSON-LD | [`index.html`](../index.html) |
| Title, description, Open Graph and Twitter text per page | [`src/hooks/useDocumentTitle.js`](../src/hooks/useDocumentTitle.js) |
| Canonical URL and `og:url` per page | [`src/hooks/useCanonicalUrl.js`](../src/hooks/useCanonicalUrl.js) |
| Donor directory title, description and robots rule | [`src/utils/donorsMeta.js`](../src/utils/donorsMeta.js) |
| Schema.org builders and `injectJsonLd` | [`src/utils/structuredData.js`](../src/utils/structuredData.js) |
| FAQ schema | [`src/utils/faqSchema.js`](../src/utils/faqSchema.js) |
| Crawler files | [`public/robots.txt`](../public/robots.txt), [`public/sitemap.xml`](../public/sitemap.xml), [`public/opensearch.xml`](../public/opensearch.xml), [`public/humans.txt`](../public/humans.txt) |

---

## Titles and descriptions

Call `useDocumentTitle(title, description)` once in the page component:

```jsx
useDocumentTitle("About | HEMA - Blood Donor Finder", "Learn about HEMA, our mission to make finding blood donors fast and simple, and the values behind the platform.");
```

It sets `document.title` and the description meta tag, and copies both to `og:title`, `og:description`, `twitter:title` and `twitter:description`. The previous values come back when the page unmounts.

- Titles follow `<Page> | HEMA - Blood Donor Finder`.
- Give every page its own description, in one or two plain sentences.
- `og:image`, `og:locale` and the card type are not changed per page. They come from `index.html`.

---

## Canonical URLs

Call `useCanonicalUrl("/path")` with the route's path. It points `<link rel="canonical">` and `og:url` at `https://hema-blood.vercel.app/path`.

- Pass the path only, starting with `/` and without a trailing slash. The home page is `/`.
- Leave out query strings. Every filtered view of the donor directory has the canonical URL `/donors`.
- The production origin is written in more than one place: `SITE_ORIGIN` in `useCanonicalUrl.js`, `SITE_URL` in `structuredData.js`, `index.html`, and the crawler files. If the domain changes, update them all.

---

## Donor directory and search indexing

`DonorsPage` builds its title and description from the active filters with `buildDonorsPageMeta`, so a shared link such as `/donors?group=O-&city=Mumbai` has a clear title.

`donorsRobotsContent` returns `noindex, follow` when any filter is active and `null` otherwise. Filter combinations are almost endless and show the same donors, so only the plain `/donors` page should be indexed. `NotFoundPage` also sets `noindex, follow`, because the server answers unknown addresses with `index.html`.

---

## Structured data

`index.html` has a static `WebApplication` block. Pages add their own with a builder and `injectJsonLd(schema, name)`, which appends a `<script type="application/ld+json" data-schema="name">` and returns a function that removes it. Return that function from the effect, or the block stays after the user leaves the page:

```jsx
useEffect(() => injectJsonLd(buildDonorsPageSchema(), "hema-donors-page"), []);
```

| Builder | Type |
|---|---|
| `buildWebSiteSchema` | `WebSite`, with a search action for `/donors?city=` |
| `buildOrganizationSchema` | `Organization` |
| `buildDonorsPageSchema` | `SearchResultsPage` |
| `buildBecomeDonorSchema` | `WebPage` |
| `buildFaqSchema` | `FAQPage`, from the same array the accordion on the How It Works page shows |

Rules:

- Describe only what the page shows. Build the schema from the same data as the interface when you can, as the FAQ does.
- Never put donor names, phone numbers or other personal details in structured data.

---

## Crawler files

- **`robots.txt`** allows everything and points to the sitemap.
- **`sitemap.xml`** lists the public routes. Set `lastmod` to the date the page's content changed, not the date of every deploy.
- **`opensearch.xml`** lets browsers add HEMA as a search engine. It searches donors by city.
- **`humans.txt`** credits the team and lists the main technologies.

---

## Checklist for a new page

1. `useDocumentTitle` with a unique title and description.
2. `useCanonicalUrl` with the route path.
3. An entry in `public/sitemap.xml`, unless the page should not be indexed.
4. Structured data, only if a Schema.org type describes the page well.
5. Tests next to the existing ones: [`canonical-url`](../tests/canonical-url.test.mjs), [`document-title-social`](../tests/document-title-social.test.mjs), [`donors-meta`](../tests/donors-meta.test.mjs), [`structured-data`](../tests/structured-data.test.mjs), [`faq-schema`](../tests/faq-schema.test.mjs) and [`seo-files`](../tests/seo-files.test.mjs).

To look at the result, open the page, then the **Elements** panel in the browser's developer tools, and inspect `<head>`. "View source" shows only the defaults from `index.html`.
