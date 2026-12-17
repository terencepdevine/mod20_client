/**
 * Helpers for rich text (HTML from the TipTap TextEditor)
 */

// Tags that separate words; any other tag (strong, em, a, ...) sits inside a word run
const BLOCK_TAG = /<\/?(p|div|br|li|ul|ol|h[1-6]|blockquote|table|tr|td|th)\b[^>]*>/gi;

// The entities TipTap writes, decoded in one pass so "&amp;lt;" stays "&lt;"
const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&amp;": "&",
};

/**
 * Visible text of rich text HTML, for places that can't render HTML
 */
export const htmlToText = (html?: string | null): string =>
  (html ?? "")
    .replace(BLOCK_TAG, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(nbsp|lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, " ")
    .trim();

/**
 * True when rich text HTML has visible text (TipTap stores an empty editor as "<p></p>")
 */
export const hasText = (html?: string | null): html is string =>
  htmlToText(html) !== "";

/**
 * A plain text excerpt of rich text HTML: at most maxLength characters, cut at
 * the last whole word, with an ellipsis when shortened
 */
export const htmlExcerpt = (html: string | null | undefined, maxLength: number): string => {
  const text = htmlToText(html);
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength + 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : text.slice(0, maxLength)).replace(/[\s.,;:!?-]+$/, "")}…`;
};
