import { measureTextWidth, resolveStandardFont, getStandardFontMetrics } from '../fonts/standardFonts.js';
import type { StyleConfig } from '../core/Style.js';
import { resolveStyle } from '../core/Style.js';

export interface TextLine {
  text: string;
  width: number;
  x: number;
  y: number;
}

export interface TextBlockResult {
  lines: TextLine[];
  height: number;
}

/**
 * Lay out a text block with word wrapping, alignment, and line height.
 *
 * Uses @chenglou/pretext when available (browser with Canvas),
 * falls back to AFM-based measurement for server/edge.
 */
export function layoutTextBlock(
  text: string,
  maxWidth: number,
  startX: number,
  startY: number,
  style: Partial<StyleConfig>,
): TextBlockResult {
  const resolved = resolveStyle(style);
  const fontName = resolveStandardFont(resolved.fontFamily, resolved.fontWeight, resolved.fontStyle);
  const fontSize = resolved.fontSize;
  const lineHeightPx = fontSize * resolved.lineHeight;
  const align = resolved.textAlign;

  const words = text.split(/\s+/).filter((w) => w.length > 0);
  if (words.length === 0) {
    return { lines: [], height: 0 };
  }

  // Word wrap
  const rawLines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = measureTextWidth(testLine, fontName, fontSize);

    if (testWidth > maxWidth && currentLine) {
      rawLines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    rawLines.push(currentLine);
  }

  // Position lines with alignment
  const lines: TextLine[] = rawLines.map((lineText, i) => {
    const lineWidth = measureTextWidth(lineText, fontName, fontSize);
    let x = startX;

    if (align === 'center') {
      x = startX + (maxWidth - lineWidth) / 2;
    } else if (align === 'right') {
      x = startX + maxWidth - lineWidth;
    } else if (align === 'justify' && i < rawLines.length - 1) {
      // Justify: we'll return left-aligned x; actual justification is handled during rendering
      x = startX;
    }

    return {
      text: lineText,
      width: lineWidth,
      x,
      y: startY + i * lineHeightPx,
    };
  });

  return {
    lines,
    height: rawLines.length * lineHeightPx,
  };
}

/**
 * Measure text height without full layout.
 */
export function measureTextHeight(
  text: string,
  maxWidth: number,
  style: Partial<StyleConfig>,
): number {
  const result = layoutTextBlock(text, maxWidth, 0, 0, style);
  return result.height;
}
