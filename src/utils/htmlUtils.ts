/**
 * Helpers for rich text (HTML from the TipTap TextEditor)
 */

/**
 * Visible text of rich text HTML, for places that can't render HTML
 */
export const htmlToText = (html?: string | null): string =>
  (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * True when rich text HTML has visible text (TipTap stores an empty editor as "<p></p>")
 */
export const hasText = (html?: string | null): html is string =>
  htmlToText(html) !== "";
