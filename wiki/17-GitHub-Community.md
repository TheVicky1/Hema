<p align="right"><a href="Home"><img src="https://raw.githubusercontent.com/TheVicky1/Hema/main/public/hema-logo.png" alt="HEMA Logo" width="28" height="28" align="left" /></a> <a href="Home">Wiki Home</a> &gt; <strong>17. GitHub Community</strong></p>

# GitHub Community & Issue Governance

HEMA uses structured GitHub labels, issue templates, automated contributor welcomes, and a live Hall of Fame sync so newcomers can find, claim, and ship their first pull request smoothly.

---

## 🏷️ Complete Issue Label Guide

| Label | Purpose & Best For | Browse Open Tasks |
| :--- | :--- | :--- |
| `good first issue` | Beginner-friendly tasks scoped to 1 to 3 files (15 to 30 min) | [View tasks](https://github.com/TheVicky1/Hema/labels/good%20first%20issue) |
| `beginner-friendly` | Low-friction docs, HTML meta, or static config improvements | [View tasks](https://github.com/TheVicky1/Hema/labels/beginner-friendly) |
| `first-timers-only` | Reserved for developers making their very first open-source PR | [View tasks](https://github.com/TheVicky1/Hema/labels/first-timers-only) |
| `hacktoberfest` | Curated tasks participating in Hacktoberfest open-source events | [View tasks](https://github.com/TheVicky1/Hema/labels/hacktoberfest) |
| `up-for-grabs` | Ready-to-claim tasks with clear acceptance criteria | [View tasks](https://github.com/TheVicky1/Hema/labels/up-for-grabs) |
| `contributions-welcome` | Tasks actively seeking community contributors | [View tasks](https://github.com/TheVicky1/Hema/labels/contributions-welcome) |
| `seo` | Schema.org JSON-LD, Open Graph, sitemaps, and search discoverability | [View tasks](https://github.com/TheVicky1/Hema/labels/seo) |
| `a11y` | WCAG 2.1 AA accessibility, ARIA landmarks, and keyboard navigation | [View tasks](https://github.com/TheVicky1/Hema/labels/a11y) |
| `performance` | Core Web Vitals, bundle budgets, caching, and PWA enhancements | [View tasks](https://github.com/TheVicky1/Hema/labels/performance) |
| `react` | React 19 components, hooks, Context, and state management | [View tasks](https://github.com/TheVicky1/Hema/labels/react) |
| `documentation` | Wiki chapters, `docs/` guides, and Markdown onboarding | [View tasks](https://github.com/TheVicky1/Hema/labels/documentation) |
| `bug` | Confirmed UI, accessibility, or logic defects | [View tasks](https://github.com/TheVicky1/Hema/labels/bug) |

---

## 🤖 Community Automation

- **Welcome Bot** (`.github/workflows/welcome-contributor.yml`): Greets first-time issue authors and PR contributors with quick-start links.
- **Hall of Fame Sync** (`.github/workflows/sync-contributors.yml` + `scripts/sync-contributors.mjs`): Automatically updates `README.md` and `CONTRIBUTORS.md` with every merged contributor's GitHub avatar and profile link.
- **CI Quality Gates** (`.github/workflows/ci.yml`): Validates zero secrets, Markdown relative links, 195+ `node --test` unit tests, ESLint 10, and Vite 8 production builds on every PR.

---

**Keywords:** GitHub community governance, open source issue labels, good first issue React, Hacktoberfest 2026 issues, SEO issues, accessibility issues, contributor automation, HEMA open source community.
