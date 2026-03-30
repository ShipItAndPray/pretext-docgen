/**
 * Standard 14 PDF font metrics.
 * Average character widths as a fraction of fontSize, derived from the AFM spec.
 * These allow accurate-enough text measurement without embedding fonts.
 */

export interface FontMetrics {
  /** Average character width as fraction of fontSize */
  avgCharWidth: number;
  /** Space character width as fraction of fontSize */
  spaceWidth: number;
  /** Ascent as fraction of fontSize */
  ascent: number;
  /** Descent as fraction of fontSize (negative) */
  descent: number;
  /** Cap height as fraction of fontSize */
  capHeight: number;
}

/**
 * Per-character widths for Helvetica (as fraction of 1000 units / fontSize).
 * Subset of the most common ASCII characters.
 */
const HELVETICA_WIDTHS: Record<number, number> = {
  32: 278, 33: 278, 34: 355, 35: 556, 36: 556, 37: 889, 38: 667, 39: 191,
  40: 333, 41: 333, 42: 389, 43: 584, 44: 278, 45: 333, 46: 278, 47: 278,
  48: 556, 49: 556, 50: 556, 51: 556, 52: 556, 53: 556, 54: 556, 55: 556,
  56: 556, 57: 556, 58: 278, 59: 278, 60: 584, 61: 584, 62: 584, 63: 556,
  64: 1015, 65: 667, 66: 667, 67: 722, 68: 722, 69: 667, 70: 611, 71: 778,
  72: 722, 73: 278, 74: 500, 75: 667, 76: 556, 77: 833, 78: 722, 79: 778,
  80: 667, 81: 778, 82: 722, 83: 667, 84: 611, 85: 722, 86: 667, 87: 944,
  88: 667, 89: 667, 90: 611, 91: 278, 92: 278, 93: 278, 94: 469, 95: 556,
  96: 333, 97: 556, 98: 556, 99: 500, 100: 556, 101: 556, 102: 278, 103: 556,
  104: 556, 105: 222, 106: 222, 107: 500, 108: 222, 109: 833, 110: 556,
  111: 556, 112: 556, 113: 556, 114: 333, 115: 500, 116: 278, 117: 556,
  118: 500, 119: 722, 120: 500, 121: 500, 122: 500, 123: 334, 124: 260,
  125: 334, 126: 584,
};

const HELVETICA_BOLD_WIDTHS: Record<number, number> = {
  32: 278, 33: 333, 34: 474, 35: 556, 36: 556, 37: 889, 38: 722, 39: 238,
  40: 333, 41: 333, 42: 389, 43: 584, 44: 278, 45: 333, 46: 278, 47: 278,
  48: 556, 49: 556, 50: 556, 51: 556, 52: 556, 53: 556, 54: 556, 55: 556,
  56: 556, 57: 556, 58: 333, 59: 333, 60: 584, 61: 584, 62: 584, 63: 611,
  64: 975, 65: 722, 66: 722, 67: 722, 68: 722, 69: 667, 70: 611, 71: 778,
  72: 722, 73: 278, 74: 556, 75: 722, 76: 611, 77: 833, 78: 722, 79: 778,
  80: 667, 81: 778, 82: 722, 83: 667, 84: 611, 85: 722, 86: 667, 87: 944,
  88: 667, 89: 667, 90: 611, 91: 333, 92: 278, 93: 333, 94: 584, 95: 556,
  96: 333, 97: 556, 98: 611, 99: 556, 100: 611, 101: 556, 102: 333, 103: 611,
  104: 611, 105: 278, 106: 278, 107: 556, 108: 278, 109: 889, 110: 611,
  111: 611, 112: 611, 113: 611, 114: 389, 115: 556, 116: 333, 117: 611,
  118: 556, 119: 778, 120: 556, 121: 556, 122: 500, 123: 389, 124: 280,
  125: 389, 126: 584,
};

const TIMES_WIDTHS: Record<number, number> = {
  32: 250, 33: 333, 34: 408, 35: 500, 36: 500, 37: 833, 38: 778, 39: 180,
  40: 333, 41: 333, 42: 500, 43: 564, 44: 250, 45: 333, 46: 250, 47: 278,
  48: 500, 49: 500, 50: 500, 51: 500, 52: 500, 53: 500, 54: 500, 55: 500,
  56: 500, 57: 500, 58: 278, 59: 278, 60: 564, 61: 564, 62: 564, 63: 444,
  64: 921, 65: 722, 66: 667, 67: 667, 68: 722, 69: 611, 70: 556, 71: 722,
  72: 722, 73: 333, 74: 389, 75: 722, 76: 611, 77: 889, 78: 722, 79: 722,
  80: 556, 81: 722, 82: 667, 83: 556, 84: 611, 85: 722, 86: 722, 87: 944,
  88: 722, 89: 722, 90: 611, 91: 333, 92: 278, 93: 333, 94: 469, 95: 500,
  96: 333, 97: 444, 98: 500, 99: 444, 100: 500, 101: 444, 102: 333, 103: 500,
  104: 500, 105: 278, 106: 278, 107: 500, 108: 278, 109: 778, 110: 500,
  111: 500, 112: 500, 113: 500, 114: 333, 115: 389, 116: 278, 117: 500,
  118: 500, 119: 722, 120: 500, 121: 500, 122: 444, 123: 480, 124: 200,
  125: 480, 126: 541,
};

const COURIER_WIDTHS: Record<number, number> = {};
// Courier is monospaced: every character is 600 units wide
for (let i = 32; i <= 126; i++) COURIER_WIDTHS[i] = 600;

export type StandardFontName =
  | 'Helvetica' | 'Helvetica-Bold' | 'Helvetica-Oblique' | 'Helvetica-BoldOblique'
  | 'Times-Roman' | 'Times-Bold' | 'Times-Italic' | 'Times-BoldItalic'
  | 'Courier' | 'Courier-Bold' | 'Courier-Oblique' | 'Courier-BoldOblique'
  | 'Symbol' | 'ZapfDingbats';

const FONT_CHAR_WIDTHS: Record<string, Record<number, number>> = {
  'Helvetica': HELVETICA_WIDTHS,
  'Helvetica-Oblique': HELVETICA_WIDTHS,
  'Helvetica-Bold': HELVETICA_BOLD_WIDTHS,
  'Helvetica-BoldOblique': HELVETICA_BOLD_WIDTHS,
  'Times-Roman': TIMES_WIDTHS,
  'Times-Bold': TIMES_WIDTHS,
  'Times-Italic': TIMES_WIDTHS,
  'Times-BoldItalic': TIMES_WIDTHS,
  'Courier': COURIER_WIDTHS,
  'Courier-Bold': COURIER_WIDTHS,
  'Courier-Oblique': COURIER_WIDTHS,
  'Courier-BoldOblique': COURIER_WIDTHS,
};

const FONT_METRICS: Record<string, FontMetrics> = {
  'Helvetica':              { avgCharWidth: 0.513, spaceWidth: 0.278, ascent: 0.718, descent: -0.207, capHeight: 0.718 },
  'Helvetica-Bold':         { avgCharWidth: 0.535, spaceWidth: 0.278, ascent: 0.718, descent: -0.207, capHeight: 0.718 },
  'Helvetica-Oblique':      { avgCharWidth: 0.513, spaceWidth: 0.278, ascent: 0.718, descent: -0.207, capHeight: 0.718 },
  'Helvetica-BoldOblique':  { avgCharWidth: 0.535, spaceWidth: 0.278, ascent: 0.718, descent: -0.207, capHeight: 0.718 },
  'Times-Roman':            { avgCharWidth: 0.481, spaceWidth: 0.250, ascent: 0.683, descent: -0.217, capHeight: 0.662 },
  'Times-Bold':             { avgCharWidth: 0.504, spaceWidth: 0.250, ascent: 0.683, descent: -0.217, capHeight: 0.676 },
  'Times-Italic':           { avgCharWidth: 0.481, spaceWidth: 0.250, ascent: 0.683, descent: -0.217, capHeight: 0.653 },
  'Times-BoldItalic':       { avgCharWidth: 0.504, spaceWidth: 0.250, ascent: 0.683, descent: -0.217, capHeight: 0.669 },
  'Courier':                { avgCharWidth: 0.600, spaceWidth: 0.600, ascent: 0.629, descent: -0.157, capHeight: 0.562 },
  'Courier-Bold':           { avgCharWidth: 0.600, spaceWidth: 0.600, ascent: 0.629, descent: -0.157, capHeight: 0.562 },
  'Courier-Oblique':        { avgCharWidth: 0.600, spaceWidth: 0.600, ascent: 0.629, descent: -0.157, capHeight: 0.562 },
  'Courier-BoldOblique':    { avgCharWidth: 0.600, spaceWidth: 0.600, ascent: 0.629, descent: -0.157, capHeight: 0.562 },
};

export function getStandardFontMetrics(fontName: string): FontMetrics | undefined {
  return FONT_METRICS[fontName];
}

/**
 * Measure text width using character-level AFM widths.
 * Returns width in points.
 */
export function measureTextWidth(text: string, fontName: string, fontSize: number): number {
  const widths = FONT_CHAR_WIDTHS[fontName];
  if (!widths) {
    // Fallback: use Helvetica metrics and average character width
    const metrics = FONT_METRICS['Helvetica'];
    return text.length * metrics.avgCharWidth * fontSize;
  }

  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const w = widths[code];
    total += w !== undefined ? w : 556; // default to medium width
  }
  return (total / 1000) * fontSize;
}

/**
 * Get the line height for a font at a given size.
 */
export function getLineHeight(fontName: string, fontSize: number, lineHeightMultiplier: number): number {
  const metrics = FONT_METRICS[fontName] ?? FONT_METRICS['Helvetica'];
  return fontSize * lineHeightMultiplier;
}

/**
 * Resolve font family + weight + style to a standard font name.
 */
export function resolveStandardFont(family: string, weight?: string, style?: string): string {
  const fam = family.toLowerCase();
  const isBold = weight === 'bold';
  const isItalic = style === 'italic' || style === 'oblique';

  if (fam.includes('courier') || fam === 'monospace') {
    if (isBold && isItalic) return 'Courier-BoldOblique';
    if (isBold) return 'Courier-Bold';
    if (isItalic) return 'Courier-Oblique';
    return 'Courier';
  }

  if (fam.includes('times') || fam === 'serif') {
    if (isBold && isItalic) return 'Times-BoldItalic';
    if (isBold) return 'Times-Bold';
    if (isItalic) return 'Times-Italic';
    return 'Times-Roman';
  }

  // Default: Helvetica (sans-serif)
  if (isBold && isItalic) return 'Helvetica-BoldOblique';
  if (isBold) return 'Helvetica-Bold';
  if (isItalic) return 'Helvetica-Oblique';
  return 'Helvetica';
}
