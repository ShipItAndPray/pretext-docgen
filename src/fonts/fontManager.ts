import { PDFDocument, PDFFont, StandardFonts } from 'pdf-lib';
import { resolveStandardFont } from './standardFonts.js';

/**
 * Manages font loading and caching for a PDF document.
 */

export interface CustomFontEntry {
  name: string;
  data: Uint8Array;
  weight?: string;
  style?: string;
}

// Map of standard font names to pdf-lib StandardFonts enum
const STANDARD_FONT_MAP: Record<string, StandardFonts> = {
  'Helvetica': StandardFonts.Helvetica,
  'Helvetica-Bold': StandardFonts.HelveticaBold,
  'Helvetica-Oblique': StandardFonts.HelveticaOblique,
  'Helvetica-BoldOblique': StandardFonts.HelveticaBoldOblique,
  'Times-Roman': StandardFonts.TimesRoman,
  'Times-Bold': StandardFonts.TimesRomanBold,
  'Times-Italic': StandardFonts.TimesRomanItalic,
  'Times-BoldItalic': StandardFonts.TimesRomanBoldItalic,
  'Courier': StandardFonts.Courier,
  'Courier-Bold': StandardFonts.CourierBold,
  'Courier-Oblique': StandardFonts.CourierOblique,
  'Courier-BoldOblique': StandardFonts.CourierBoldOblique,
};

export class FontManager {
  private fontCache = new Map<string, PDFFont>();
  private customFonts: CustomFontEntry[] = [];
  private customFontPDFMap = new Map<string, PDFFont>();

  registerCustomFont(name: string, data: Uint8Array, options?: { weight?: string; style?: string }): void {
    this.customFonts.push({ name, data, weight: options?.weight, style: options?.style });
  }

  /**
   * Get or embed a font in the PDF document.
   */
  async getFont(doc: PDFDocument, family: string, weight?: string, style?: string): Promise<PDFFont> {
    // Check custom fonts first
    const customKey = `${family}-${weight ?? 'normal'}-${style ?? 'normal'}`;
    const cachedCustom = this.customFontPDFMap.get(customKey);
    if (cachedCustom) return cachedCustom;

    const custom = this.customFonts.find(
      (f) => f.name === family && (f.weight ?? 'normal') === (weight ?? 'normal') && (f.style ?? 'normal') === (style ?? 'normal'),
    );
    if (custom) {
      const font = await doc.embedFont(custom.data, { subset: true });
      this.customFontPDFMap.set(customKey, font);
      return font;
    }

    // Resolve to standard font
    const stdName = resolveStandardFont(family, weight, style);
    const cached = this.fontCache.get(stdName);
    if (cached) return cached;

    const stdFont = STANDARD_FONT_MAP[stdName];
    if (stdFont) {
      const font = await doc.embedFont(stdFont);
      this.fontCache.set(stdName, font);
      return font;
    }

    // Fallback
    const fallback = await doc.embedFont(StandardFonts.Helvetica);
    this.fontCache.set(stdName, fallback);
    return fallback;
  }

  /** Clear cache (call between documents) */
  clear(): void {
    this.fontCache.clear();
    this.customFontPDFMap.clear();
  }
}
