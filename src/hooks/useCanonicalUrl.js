import { useEffect } from "react";

export const SITE_ORIGIN = "https://hema-blood.vercel.app";

/** Returns the absolute canonical URL for a route path such as "/donors". */
export function canonicalUrlFor(path) {
  return `${SITE_ORIGIN}${path === "/" ? "/" : path}`;
}

/** Sets (or, when value is null, removes) an attribute on an element. */
function setOrRemove(el, name, value) {
  if (value === null) el.removeAttribute(name);
  else el.setAttribute(name, value);
}

/**
 * Points <link rel="canonical"> and <meta property="og:url"> in `doc` at the given route.
 * Returns a cleanup function that restores the previous values.
 * Does nothing (and returns undefined) when `doc` is missing or the tags are absent.
 */
export function applyCanonicalUrl(path, doc) {
  if (!doc || typeof doc.querySelector !== "function") return undefined;

  const link = doc.querySelector('link[rel="canonical"]');
  const ogUrl = doc.querySelector('meta[property="og:url"]');
  if (!link && !ogUrl) return undefined;

  const url = canonicalUrlFor(path);
  const previousHref = link ? link.getAttribute("href") : null;
  const previousOgUrl = ogUrl ? ogUrl.getAttribute("content") : null;

  if (link) link.setAttribute("href", url);
  if (ogUrl) ogUrl.setAttribute("content", url);

  return () => {
    if (link) setOrRemove(link, "href", previousHref);
    if (ogUrl) setOrRemove(ogUrl, "content", previousOgUrl);
  };
}

/**
 * Keeps <link rel="canonical"> and <meta property="og:url"> pointed at the current route.
 * The previous values are restored when the component unmounts.
 */
export function useCanonicalUrl(path) {
  useEffect(() => {
    const doc = typeof document === "undefined" ? undefined : document;
    return applyCanonicalUrl(path, doc);
  }, [path]);
}
