<p align="right"><a href="Home"><img src="https://raw.githubusercontent.com/TheVicky1/Hema/main/public/hema-logo.png" alt="HEMA Logo" width="28" height="28" align="left" /></a> <a href="Home">Wiki Home</a> &gt; <strong>15. Contributing Guide</strong></p>

# Open Source Contributing Guide

We welcome contributors of all experience levels! **HEMA** is built to be an approachable, high-impact humanitarian open-source project with fast maintainer reviews and zero-friction local setup.

---

## 🌟 Why Contribute to HEMA?

- **Real Humanitarian Impact**: Help build a fast, accessible blood donor coordination platform designed for urgent emergencies.
- **Beginner-Friendly & Hacktoberfest Ready**: Curated `good first issue` and `beginner-friendly` tasks scoped to 15 to 45 minutes.
- **Fast Feedback Loop**: Maintainers review community pull requests promptly and help you get across the finish line.
- **Permanent Hall of Fame Credit**: Every merged contributor is automatically showcased with their GitHub avatar in `README.md` and `CONTRIBUTORS.md`.

---

## 🎯 Find an Issue by Skill Track

Pick an open issue that matches your comfort zone and interests:

- **🌱 Good First Issues (Best for Beginners):** [Browse `good first issue`](https://github.com/TheVicky1/Hema/labels/good%20first%20issue)
- **📝 Documentation & Wiki:** [Browse `documentation`](https://github.com/TheVicky1/Hema/labels/documentation)
- **🔍 Technical SEO & Schema.org:** [Browse `seo`](https://github.com/TheVicky1/Hema/labels/seo)
- **♿ Accessibility (WCAG 2.1 AA):** [Browse `a11y`](https://github.com/TheVicky1/Hema/labels/a11y)
- **⚡ Performance, Core Web Vitals & PWA:** [Browse `performance`](https://github.com/TheVicky1/Hema/labels/performance)
- **⚛️ React 19 Components & Hooks:** [Browse `react`](https://github.com/TheVicky1/Hema/labels/react)
- **🏷️ Up For Grabs / Help Wanted:** [Browse `up-for-grabs`](https://github.com/TheVicky1/Hema/labels/up-for-grabs) | [Browse `help wanted`](https://github.com/TheVicky1/Hema/labels/help%20wanted)

---

## 🚀 8-Step Contribution Workflow

1. **Pick an open issue** and comment to claim it so work is not duplicated.
2. **Fork** [`TheVicky1/Hema`](https://github.com/TheVicky1/Hema) and clone your fork locally.
3. **Create a clean branch** from up-to-date `main` (`git checkout -b feat/your-feature`).
4. **Install dependencies** with `npm install` and start the Vite 8 dev server with `npm run dev`.
5. **Make focused changes** matching the issue's acceptance criteria and existing CSS/accessibility tokens.
6. **Verify all CI checks locally** before pushing:
   ```bash
   node scratch/secret-scan.mjs
   node scratch/check-links.mjs
   node scratch/check-dependency-health.mjs
   npm run test:unit
   npm run lint
   npm run build
   npm run check:bundle
   ```
7. **Open a Pull Request** referencing `Closes #<issue-number>` in the description.
8. **Respond to review feedback** promptly; once merged, you will be featured in the **Contributors Hall of Fame**!

---

## ❓ First-Time Contributor FAQ

- **Do I need React experience?** No! Many beginner-friendly issues only require editing Markdown files, HTML meta tags, or static JSON/XML files.
- **How long does PR review take?** Maintainers review community pull requests within 48 hours.
- **Can I claim an issue?** Yes, just comment on any open issue tagged `good first issue` to let others know you are working on it.
- **What if I get stuck?** Feel free to ask for help directly in the issue thread or start a conversation in GitHub Discussions.

---

**Keywords:** open source contributing, good first issue, hacktoberfest, React 19 PR workflow, Vite 8 contributor setup, SEO issues, accessibility issues, first-time contributors, up-for-grabs, contributions welcome.
