// Prefetches lazy-loaded route chunks ahead of navigation (on link hover/focus).
// The loaders reuse the same import() specifiers as the lazy() routes in App.jsx,
// so Vite serves the same chunk and nothing is imported eagerly.

export const ROUTE_LOADERS = {
  "/":             () => import("../pages/HomePage"),
  "/donors":       () => import("../pages/DonorsPage"),
  "/become-donor": () => import("../pages/BecomeDonorPage"),
  "/how-it-works": () => import("../pages/HowItWorksPage"),
  "/about":        () => import("../pages/AboutPage"),
};

// Returns a prefetch(path, connection) function that loads each known route at most once.
// Skips the load when connection.saveData is true, and ignores unknown paths.
export function createRoutePrefetcher(loaders) {
  const prefetched = new Set();

  return function prefetch(path, connection) {
    if (connection?.saveData) return false;
    if (!Object.prototype.hasOwnProperty.call(loaders, path)) return false;
    if (prefetched.has(path)) return false;

    prefetched.add(path);
    Promise.resolve()
      .then(() => loaders[path]())
      .catch(() => {
        // Allow a retry on the next hover/focus if the chunk failed to download.
        prefetched.delete(path);
      });
    return true;
  };
}

const prefetchRouteChunk = createRoutePrefetcher(ROUTE_LOADERS);

export function prefetchRoute(path) {
  const connection = typeof navigator !== "undefined" ? navigator.connection : undefined;
  return prefetchRouteChunk(path, connection);
}
