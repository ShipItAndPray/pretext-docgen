import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from 'pdf-lib';
import { Page, type RenderCommand } from '../core/Page.js';
import { FontManager } from '../fonts/fontManager.js';
import { parseColor } from '../utils/color.js';
import { applyMetadata, type PDFMetadata } from '../utils/metadata.js';

/**
 * Converts Page objects with render commands into a valid PDF using pdf-lib.
 */
export class PdfWriter {
  private fontManager: FontManager;

  constructor(fontManager: FontManager) {
    this.fontManager = fontManager;
  }

  async write(pages: Page[], metadata?: PDFMetadata, compress?: boolean): Promise<Uint8Array> {
    const doc = await PDFDocument.create();

    if (metadata) {
      applyMetadata(doc, metadata);
    }

    // Font cache for this document
    const fontCache = new Map<string, PDFFont>();

    const getFont = async (fontName: string): Promise<PDFFont> => {
      const cached = fontCache.get(fontName);
      if (cached) return cached;

      // Parse font name to family/weight/style
      let weight: string | undefined;
      let style: string | undefined;
      let family = fontName;

      if (fontName.includes('-Bold')) {
        weight = 'bold';
        family = fontName.replace('-Bold', '').replace('Oblique', '').replace('Italic', '');
      }
      if (fontName.includes('Oblique') || fontName.includes('Italic')) {
        style = 'italic';
        family = family.replace('-Oblique', '').replace('-Italic', '').replace('Oblique', '').replace('Italic', '');
      }
      if (fontName.includes('BoldOblique') || fontName.includes('BoldItalic')) {
        weight = 'bold';
        style = 'italic';
      }

      const font = await this.fontManager.getFont(doc, family || 'Helvetica', weight, style);
      fontCache.set(fontName, font);
      return font;
    };

    for (const page of pages) {
      const pdfPage = doc.addPage([page.width, page.height]);

      for (const cmd of page.commands) {
        await this.renderCommand(cmd, pdfPage, doc, getFont);
      }
    }

    return doc.save({ useObjectStreams: compress ?? false });
  }

  private async renderCommand(
    cmd: RenderCommand,
    page: PDFPage,
    doc: PDFDocument,
    getFont: (name: string) => Promise<PDFFont>,
  ): Promise<void> {
    switch (cmd.type) {
      case 'text': {
        const font = await getFont(cmd.fontName);
        const color = parseColor(cmd.color);
        page.drawText(cmd.text, {
          x: cmd.x,
          y: cmd.y,
          size: cmd.fontSize,
          font,
          color: rgb(color.r, color.g, color.b),
        });
        break;
      }

      case 'rect': {
        const options: Record<string, unknown> = {
          x: cmd.x,
          y: cmd.y,
          width: cmd.width,
          height: cmd.height,
        };

        if (cmd.color) {
          const fill = parseColor(cmd.color);
          options.color = rgb(fill.r, fill.g, fill.b);
        }

        if (cmd.borderColor) {
          const border = parseColor(cmd.borderColor);
          options.borderColor = rgb(border.r, border.g, border.b);
          options.borderWidth = cmd.borderWidth ?? 0.5;
        }

        if (!cmd.color) {
          options.opacity = 0;
        }

        page.drawRectangle(options as Parameters<PDFPage['drawRectangle']>[0]);
        break;
      }

      case 'line': {
        const color = parseColor(cmd.color);
        page.drawLine({
          start: { x: cmd.x1, y: cmd.y1 },
          end: { x: cmd.x2, y: cmd.y2 },
          thickness: cmd.width,
          color: rgb(color.r, color.g, color.b),
        });
        break;
      }

      case 'image': {
        const format = this.detectFormat(cmd.data);
        let image;
        if (format === 'png') {
          image = await doc.embedPng(cmd.data);
        } else {
          image = await doc.embedJpg(cmd.data);
        }
        page.drawImage(image, {
          x: cmd.x,
          y: cmd.y,
          width: cmd.width,
          height: cmd.height,
        });
        break;
      }
    }
  }

  private detectFormat(data: Uint8Array): 'png' | 'jpeg' {
    if (data[0] === 0x89 && data[1] === 0x50) return 'png';
    return 'jpeg';
  }
}
