/**
 * Image layout — calculates position and dimensions for an embedded image.
 */

export interface ImageOptions {
  width?: number;
  height?: number;
  fit?: 'contain' | 'cover' | 'fill' | 'none';
  align?: 'left' | 'center' | 'right';
  caption?: string;
}

export interface ImageLayoutResult {
  x: number;
  y: number;
  width: number;
  height: number;
  totalHeight: number; // includes caption
}

/**
 * Detect image format from magic bytes.
 */
export function detectImageFormat(data: Uint8Array): 'png' | 'jpeg' | 'unknown' {
  if (data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47) {
    return 'png';
  }
  if (data[0] === 0xff && data[1] === 0xd8) {
    return 'jpeg';
  }
  return 'unknown';
}

/**
 * Calculate image layout dimensions.
 */
export function layoutImage(
  originalWidth: number,
  originalHeight: number,
  options: ImageOptions,
  contentX: number,
  contentY: number,
  contentWidth: number,
): ImageLayoutResult {
  const fit = options.fit ?? 'contain';
  const align = options.align ?? 'left';

  let targetW = options.width ?? originalWidth;
  let targetH = options.height ?? originalHeight;

  // Cap at content width
  if (targetW > contentWidth) {
    const scale = contentWidth / targetW;
    targetW = contentWidth;
    targetH = targetH * scale;
  }

  if (fit === 'contain') {
    const scaleX = targetW / originalWidth;
    const scaleY = targetH / originalHeight;
    const scale = Math.min(scaleX, scaleY);
    targetW = originalWidth * scale;
    targetH = originalHeight * scale;
  } else if (fit === 'cover') {
    const scaleX = targetW / originalWidth;
    const scaleY = targetH / originalHeight;
    const scale = Math.max(scaleX, scaleY);
    targetW = originalWidth * scale;
    targetH = originalHeight * scale;
  } else if (fit === 'fill') {
    // Use target dimensions as-is
  } else if (fit === 'none') {
    targetW = Math.min(originalWidth, contentWidth);
    targetH = originalHeight;
  }

  let x = contentX;
  if (align === 'center') {
    x = contentX + (contentWidth - targetW) / 2;
  } else if (align === 'right') {
    x = contentX + contentWidth - targetW;
  }

  // Caption adds ~20pt below the image
  const captionHeight = options.caption ? 20 : 0;

  return {
    x,
    y: contentY,
    width: targetW,
    height: targetH,
    totalHeight: targetH + captionHeight,
  };
}
