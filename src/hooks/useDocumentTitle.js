import { useEffect } from "react";

/** Open Graph and Twitter Card tags kept in sync with the route title/description. */
const SOCIAL_TAGS = [
  ['meta[property="og:title"]', "title"],
  ['meta[property="og:description"]', "description"],
  ['meta[name="twitter:title"]', "title"],
  ['meta[name="twitter:description"]', "description"],
];

/**
 * Sets the content of the og:title, og:description, twitter:title and twitter:description
 * tags in `doc` from the given title and description. Missing tags and undefined values are skipped.
 * Returns a cleanup function that restores the previous values, or undefined when nothing was changed.
 */
export function applySocialMeta(title, description, doc) {
  if (!doc || typeof doc.querySelector !== "function") return undefined;

  const restores = [];
  for (const [selector, field] of SOCIAL_TAGS) {
    const el = doc.querySelector(selector);
    const value = field === "title" ? title : description;
    if (!el || value === undefined) continue;

    const previous = el.getAttribute("content");
    el.setAttribute("content", value);
    restores.push(() => {
      if (previous === null) el.removeAttribute("content");
      else el.setAttribute("content", previous);
    });
  }

  if (restores.length === 0) return undefined;
  return () => restores.forEach((restore) => restore());
}

/**
 * Sets document.title and the <meta name="description"> for the current page,
 * along with the Open Graph and Twitter Card title/description tags.
 * The previous values are restored when the component unmounts.
 * Has no external dependencies.
 */
export function useDocumentTitle(title, description) {
  useEffect(() => {
    if (typeof document === "undefined") return;
    const undoSocial = applySocialMeta(title, description, document);
    const previousTitle = document.title;
    if (title !== undefined) document.title = title;

    if (typeof document.querySelector !== "function" || !document.head) {
      return () => {
        document.title = previousTitle;
        if (undoSocial) undoSocial();
      };
    }

    let meta = document.querySelector('meta[name="description"]');
    const created = !meta;
    if (created) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    const previousDescription = meta.getAttribute("content");

    if (description !== undefined) meta.setAttribute("content", description);

    return () => {
      document.title = previousTitle;
      if (created) {
        meta.remove();
      } else if (previousDescription !== null) {
        meta.setAttribute("content", previousDescription);
      }
      if (undoSocial) undoSocial();
    };
  }, [title, description]);
}
