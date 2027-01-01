import { GalleryImage, MediaImage } from "@mod20/types";
import { mediaUrl } from "../services/apiClient";

/**
 * Images from the media details in API responses (image beside imageId,
 * backgroundImage beside backgroundImageId, ...). Public pages never load a
 * system's whole image list.
 *
 * Sizes, all WebP:
 * - hero: exactly 1920 x 530, for page backgrounds
 * - large: fits within 1600 x 1600, for galleries and the enlarged view
 * - thumbnail: fits within 400 x 400, for small cards
 */

export type MediaImageSize = keyof MediaImage["urls"];

const BOXES = { thumbnail: 400, large: 1600 } as const;

/** An image size's address */
export const imageSrc = (image: MediaImage, size: MediaImageSize): string => mediaUrl(image.urls[size]);

/**
 * An image size's width and height, for the img attributes, so the page
 * doesn't move while it loads. thumbnail and large fit their box without
 * being enlarged; hero is always 1920 x 530.
 */
export const imageDimensions = (image: MediaImage, size: MediaImageSize): { width: number; height: number } => {
  if (size === "hero") return { width: 1920, height: 530 };
  const scale = Math.min(1, BOXES[size] / image.width, BOXES[size] / image.height);
  return { width: Math.round(image.width * scale), height: Math.round(image.height * scale) };
};

/**
 * srcSet offering thumbnail and large, so the browser loads large only
 * where the image shows wider than the thumbnail
 */
export const cardSrcSet = (image: MediaImage): string =>
  (["thumbnail", "large"] as const)
    .map((size) => `${imageSrc(image, size)} ${imageDimensions(image, size).width}w`)
    .join(", ");

/** A gallery's images in order, leaving out any whose details are missing */
export const galleryImages = (images: GalleryImage[] | undefined): MediaImage[] =>
  [...(images ?? [])]
    .sort((a, b) => a.orderby - b.orderby)
    .flatMap((entry) => (entry.image ? [entry.image] : []));
