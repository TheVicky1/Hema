# Local Development Guide

Get started with local development in under two minutes.

---

## ðŸ› ï¸ Prerequisites
- Node.js 20.19 or later (in the 20.x LTS line), or Node.js 22.12 or later
- npm v10 or higher
- Git

## ðŸš€ Setup Steps
```bash
# 1. Clone repository
git clone https://github.com/TheVicky1/Hema.git
cd Hema

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Vite Configuration & Environment

HEMA uses Vite 7 with the React plugin. `vite.config.js` keeps the default
settings, so the development server listens on port **5173** unless you override
it. To use another port, pass the Vite CLI flag through npm:

```bash
npm run dev -- --port 3000
```

### Environment variables

Vite only exposes variables whose names start with `VITE_`. They are available
in client code through `import.meta.env`, for example:

```javascript
const apiBase = import.meta.env.VITE_API_BASE_URL
```

Copy `.env.example` to `.env` (or `.env.local`) and edit the value there. The
template defines `VITE_API_BASE_URL`, which defaults to the placeholder API when
unset. Keep real local values out of version control, and restart the dev server
after changing an environment file so Vite reads the new values.

### Hot Module Replacement (HMR)

During `npm run dev`, Vite pushes updates to the open browser as you save files.
React Fast Refresh updates components in place where it is safe to do so, so you
usually keep the page and its state instead of doing a full reload. A full reload
happens for changes React cannot preserve, such as editing `vite.config.js` or an
environment file; restart the server in those cases. Production builds are
static and do not include the HMR client.
