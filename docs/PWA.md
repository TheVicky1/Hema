# HEMA - Progressive Web App Guide

HEMA can be installed and still opens without a connection. This guide explains how the Service Worker, the offline page and the manifest work together, and what to keep in mind when you change them.

| File | Role |
|---|---|
| [`public/sw.js`](../public/sw.js) | Service Worker: precaches the app shell and answers requests |
| [`vite.config.js`](../vite.config.js) | `hema-offline-assets` plugin: writes `offline-assets.js`, the list of files to precache |
| [`src/main.jsx`](../src/main.jsx) | Registers the Service Worker, in production builds only |
| [`public/offline.html`](../public/offline.html) | Standalone page used when the app shell is not available |
| [`public/manifest.json`](../public/manifest.json) | Name, icons, colors and shortcuts of the installed app |
| [`src/utils/themeColor.js`](../src/utils/themeColor.js) | Keeps `<meta name="theme-color">` in step with light and dark mode |

---

## The precache list

Vite puts a content hash in the names of its chunks, so the list of files cannot be written by hand. During `npm run build`, the `hema-offline-assets` plugin emits `offline-assets.js`, which sets `self.hemaShell`:

- `files`: `/index.html`, `/manifest.json`, both logos, `/offline.html` and everything the build puts under `/assets/`.
- `version`: the first 16 characters of a SHA-256 hash of the list, the built `index.html` and the unversioned files from `public/`.

`sw.js` loads that file with `importScripts` and names its cache `hema-shell-<version>`. Any change to a precached file changes the version, so there is no number to bump by hand.

If you add a file to `public/` that must work offline, add its path to the `files` array in the plugin.

---

## Service Worker lifecycle

1. **Install** opens `hema-shell-<version>` and stores every file in the list with `cache.addAll`. If one file fails to download, the install fails and the previous worker, if any, stays in charge.
2. **Activate** deletes older caches that start with `hema-shell-` and calls `clients.claim()`, so open pages use the new worker without a reload. Caches with other names are not touched.
3. **Fetch** handles each request as shown below.

| Request | What happens |
|---|---|
| Not `GET`, or to another origin | Ignored. The browser handles it normally |
| Page navigation | Network first. If the network fails: cached `/index.html`, then `/offline.html`, then a short text response with status 503 |
| File in the precache list, without a query string | Cache first, then network |
| Anything else on the same origin | Ignored. The browser handles it normally |

The worker does not call `skipWaiting()`. After a deploy, a new worker waits until every tab using the old one is closed.

---

## Why donor data is never cached

Only the files in the precache list are written to Cache Storage, and only during install. The fetch handler never stores a response.

- **Privacy:** a donor record has a name, an email address and a phone number. It should not stay in Cache Storage on a shared device.
- **Accuracy:** an old availability status could send someone to a donor who can no longer help.

Today the directory shows demo records from another origin (`jsonplaceholder.typicode.com`), which the worker ignores anyway. The rule matters more once HEMA serves real donors.

Do not add a rule that caches API responses, and do not add a "cache everything" fallback to the fetch handler.

The app has a separate, short cache in [`src/utils/donorCache.js`](../src/utils/donorCache.js). It keeps the demo records in `sessionStorage` for up to 5 minutes, and the browser clears it when the tab is closed.

---

## What the user sees offline

Once the worker is active, an offline navigation normally gets the cached `/index.html`. React starts and the pages load, including the lazy ones, because their chunks are precached. The donor directory still needs a connection.

`offline.html` is the second line of defence, for when `/index.html` is missing from the cache. It has inline styles and no React, so it does not depend on other files. It lists emergency numbers and has a retry button. Keep it self-contained, and check the numbers against an official source before you change them.

---

## Manifest and shortcuts

[`manifest.json`](../public/manifest.json) sets `display: standalone` and `start_url: /`. The entries in `shortcuts` appear in the menu of the installed app's icon, on systems that support them:

```json
{ "name": "Find Blood Donors", "url": "/donors" }
```

To add a shortcut, use a short `name` and the path of an existing route inside `scope` (`/`). See [ROUTING.md](ROUTING.md) for the routes.

`theme_color` in the manifest is fixed. While the app is open, `themeColor.js` updates the `theme-color` meta tag to `#0C0C0C` in dark mode and `#E11D48` in light mode.

---

## Test a change

The worker is registered only in production builds, so `npm run dev` does not use it:

```bash
npm run build
npm run preview
```

1. Open the preview address, then **Application > Service workers** in Chrome or Edge DevTools, and wait until the worker is activated.
2. Under **Cache storage**, check that `hema-shell-…` holds the shell files and no donor data.
3. Tick **Offline** and reload. The app should still open.
4. When you finish, use **Clear storage** so an old worker does not affect your next test.

The automated checks are [`tests/offline-fallback.test.mjs`](../tests/offline-fallback.test.mjs) and [`tests/pwa-manifest.test.mjs`](../tests/pwa-manifest.test.mjs).
