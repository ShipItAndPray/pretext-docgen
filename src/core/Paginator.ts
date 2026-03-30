import { Page } from './Page.js';
import { Cursor } from './Cursor.js';
import type { StyleConfig } from './Style.js';
import { resolveStyle, mergeStyles } from './Style.js';
import { layoutTextBlock } from '../layout/TextBlock.js';
import { layoutTable, type TableConfig, type LayoutTableRow } from '../layout/TableLayout.js';
import { layoutImage, detectImageFormat, type ImageOptions } from '../layout/ImageBlock.js';
import { measureTextWidth, resolveStandardFont } from '../fonts/standardFonts.js';
import { parseColor } from '../utils/color.js';

// ---- Types ----

export type PageSize = 'letter' | 'a4' | 'a3' | 'a5' | 'legal' | 'tabloid';

export interface Margins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface PageContext {
  pageNumber: number;
  totalPages: number;
  width: number;
  height: number;
  addText: (text: string, x: number, y: number, style?: Partial<StyleConfig>) => void;
  addImage: (src: Uint8Array, x: number, y: number, width: number, height: number) => void;
  addLine: (x1: number, y1: number, x2: number, y2: number, style?: { color?: string; width?: number }) => void;
}

export interface HeaderFooterConfig {
  height: number;
  render: (ctx: PageContext) => void;
}

export interface ListItem {
  text: string;
  children?: ListItem[];
  style?: Partial<StyleConfig>;
}

export interface ListOptions {
  type: 'bullet' | 'number' | 'letter' | 'roman';
  indent?: number;
  bulletChar?: string;
  startNumber?: number;
  style?: Partial<StyleConfig>;
}

// ---- Element types ----

type DocElement =
  | { kind: 'text'; text: string; style: Partial<StyleConfig> }
  | { kind: 'heading'; text: string; level: number; style: Partial<StyleConfig> }
  | { kind: 'table'; config: TableConfig }
  | { kind: 'image'; data: Uint8Array; options: ImageOptions }
  | { kind: 'list'; items: ListItem[]; options: ListOptions }
  | { kind: 'divider'; style: { color: string; width: number; margin: number } }
  | { kind: 'spacer'; height: number }
  | { kind: 'pageBreak' };

// ---- Page sizes in points ----

const PAGE_SIZES: Record<PageSize, { width: number; height: number }> = {
  letter: { width: 612, height: 792 },
  a4: { width: 595.28, height: 841.89 },
  a3: { width: 841.89, height: 1190.55 },
  a5: { width: 419.53, height: 595.28 },
  legal: { width: 612, height: 1008 },
  tabloid: { width: 792, height: 1224 },
};

export function getPageDimensions(size: PageSize | { width: number; height: number }): { width: number; height: number } {
  if (typeof size === 'string') return PAGE_SIZES[size];
  return size;
}

function parseMargins(m: Margins | number | undefined): Margins {
  if (m === undefined) return { top: 72, right: 72, bottom: 72, left: 72 };
  if (typeof m === 'number') return { top: m, right: m, bottom: m, left: m };
  return m;
}

// ---- Heading font sizes ----

const HEADING_SIZES: Record<number, number> = {
  1: 24,
  2: 20,
  3: 16,
  4: 14,
  5: 12,
  6: 11,
};

// ---- Paginator ----

export class Paginator {
  private pageWidth: number;
  private pageHeight: number;
  private margins: Margins;
  private headerConfig?: HeaderFooterConfig;
  private footerConfig?: HeaderFooterConfig;
  private defaultStyle: Partial<StyleConfig>;

  constructor(
    pageSize: PageSize | { width: number; height: number },
    margins: Margins | number | undefined,
    defaultStyle: Partial<StyleConfig>,
    headerConfig?: HeaderFooterConfig,
    footerConfig?: HeaderFooterConfig,
  ) {
    const dims = getPageDimensions(pageSize);
    this.pageWidth = dims.width;
    this.pageHeight = dims.height;
    this.margins = parseMargins(margins);
    this.defaultStyle = defaultStyle;
    this.headerConfig = headerConfig;
    this.footerConfig = footerConfig;
  }

  get contentWidth(): number {
    return this.pageWidth - this.margins.left - this.margins.right;
  }

  get headerHeight(): number {
    return this.headerConfig?.height ?? 0;
  }

  get footerHeight(): number {
    return this.footerConfig?.height ?? 0;
  }

  get contentTop(): number {
    return this.margins.top + this.headerHeight;
  }

  get contentBottom(): number {
    return this.pageHeight - this.margins.bottom - this.footerHeight;
  }

  get contentHeight(): number {
    return this.contentBottom - this.contentTop;
  }

  /**
   * Paginate elements into pages. Two-pass rendering:
   * Pass 1: layout all content to determine page count.
   * Pass 2: render headers/footers with correct totalPages.
   */
  paginate(elements: DocElement[]): Page[] {
    // Pass 1: layout content
    const pages: Page[] = [];
    let currentPage = this.newPage();
    pages.push(currentPage);
    const cursor = new Cursor(this.margins.left, this.contentTop);

    for (const el of elements) {
      this.layoutElement(el, pages, currentPage, cursor);
      currentPage = pages[pages.length - 1];
    }

    // Pass 2: render headers and footers with total page count
    const totalPages = pages.length;
    for (let i = 0; i < pages.length; i++) {
      this.renderHeaderFooter(pages[i], i + 1, totalPages);
    }

    return pages;
  }

  private newPage(): Page {
    return new Page(this.pageWidth, this.pageHeight);
  }

  private startNewPage(pages: Page[], cursor: Cursor): Page {
    const page = this.newPage();
    pages.push(page);
    cursor.moveTo(this.margins.left, this.contentTop);
    return page;
  }

  private remainingHeight(cursor: Cursor): number {
    return this.contentBottom - cursor.y;
  }

  private layoutElement(
    el: DocElement,
    pages: Page[],
    currentPage: Page,
    cursor: Cursor,
  ): void {
    switch (el.kind) {
      case 'pageBreak':
        this.startNewPage(pages, cursor);
        return;

      case 'spacer':
        if (cursor.y + el.height > this.contentBottom) {
          this.startNewPage(pages, cursor);
        }
        cursor.advance(el.height);
        return;

      case 'divider':
        this.layoutDivider(el, pages, currentPage, cursor);
        return;

      case 'text':
      case 'heading':
        this.layoutText(el, pages, cursor);
        return;

      case 'table':
        this.layoutTableElement(el.config, pages, cursor);
        return;

      case 'image':
        this.layoutImageElement(el, pages, cursor);
        return;

      case 'list':
        this.layoutListElement(el.items, el.options, pages, cursor, 0);
        return;
    }
  }

  private layoutDivider(
    el: Extract<DocElement, { kind: 'divider' }>,
    pages: Page[],
    _currentPage: Page,
    cursor: Cursor,
  ): void {
    const totalH = el.style.margin * 2 + el.style.width;
    if (cursor.y + totalH > this.contentBottom) {
      this.startNewPage(pages, cursor);
    }
    cursor.advance(el.style.margin);
    const page = pages[pages.length - 1];
    const y = this.pageHeight - cursor.y; // Convert to PDF coords
    page.addLine(
      this.margins.left, y,
      this.pageWidth - this.margins.right, y,
      el.style.color, el.style.width,
    );
    cursor.advance(el.style.width + el.style.margin);
  }

  private layoutText(
    el: Extract<DocElement, { kind: 'text' }> | Extract<DocElement, { kind: 'heading' }>,
    pages: Page[],
    cursor: Cursor,
  ): void {
    let style = mergeStyles(this.defaultStyle, el.style);
    if (el.kind === 'heading') {
      const headingEl = el as Extract<DocElement, { kind: 'heading' }>;
      style = mergeStyles(style, {
        fontSize: HEADING_SIZES[headingEl.level] ?? 12,
        fontWeight: 'bold',
        marginTop: headingEl.level <= 2 ? 16 : 10,
        marginBottom: headingEl.level <= 2 ? 8 : 4,
      });
    }

    const marginTop = style.marginTop ?? 0;
    const marginBottom = style.marginBottom ?? 4;

    // Apply top margin
    cursor.advance(marginTop);

    const result = layoutTextBlock(
      el.text,
      this.contentWidth,
      this.margins.left,
      cursor.y,
      style,
    );

    if (result.lines.length === 0) {
      cursor.advance(marginBottom);
      return;
    }

    // Check if we need a new page
    if (result.height > this.remainingHeight(cursor)) {
      this.startNewPage(pages, cursor);
      // Re-layout at new position
      const newResult = layoutTextBlock(
        el.text,
        this.contentWidth,
        this.margins.left,
        cursor.y,
        style,
      );
      this.renderTextLines(newResult.lines, pages[pages.length - 1], style);
      cursor.advance(newResult.height + marginBottom);
      return;
    }

    this.renderTextLines(result.lines, pages[pages.length - 1], style);
    cursor.advance(result.height + marginBottom);
  }

  private renderTextLines(
    lines: Array<{ text: string; x: number; y: number; width: number }>,
    page: Page,
    style: Partial<StyleConfig>,
  ): void {
    const resolved = resolveStyle(style);
    const fontName = resolveStandardFont(resolved.fontFamily, resolved.fontWeight, resolved.fontStyle);

    for (const line of lines) {
      // Convert Y from top-down to PDF bottom-up
      const pdfY = this.pageHeight - line.y - resolved.fontSize;
      page.addText(line.text, line.x, pdfY, resolved.fontSize, fontName, resolved.color, resolved.fontWeight, resolved.fontStyle);
    }
  }

  private layoutTableElement(
    config: TableConfig,
    pages: Page[],
    cursor: Cursor,
  ): void {
    const tableResult = layoutTable(config, this.margins.left, cursor.y, this.contentWidth, this.defaultStyle);
    const padding = config.style?.cellPadding ?? 4;
    const borderWidth = config.style?.borderWidth ?? 0.5;
    const borderColor = config.style?.borderColor ?? '#000000';

    // Check if entire table fits on current page
    if (tableResult.totalHeight <= this.remainingHeight(cursor)) {
      this.renderTableRows(tableResult.rows, pages[pages.length - 1], padding, borderWidth, borderColor);
      cursor.advance(tableResult.totalHeight);
      return;
    }

    // Table doesn't fit: paginate row by row
    let headerRow: LayoutTableRow | undefined;
    const dataRows = tableResult.rows.filter((r) => {
      if (r.isHeader) {
        headerRow = r;
        return false;
      }
      return true;
    });

    // Render header on first page
    if (headerRow) {
      this.renderSingleTableRow(headerRow, cursor.y, pages[pages.length - 1], padding, borderWidth, borderColor);
      cursor.advance(headerRow.height);
    }

    for (const row of dataRows) {
      if (row.height > this.remainingHeight(cursor)) {
        this.startNewPage(pages, cursor);
        // Repeat header on new page
        if (headerRow && config.repeatHeaderOnNewPage) {
          this.renderSingleTableRow(headerRow, cursor.y, pages[pages.length - 1], padding, borderWidth, borderColor);
          cursor.advance(headerRow.height);
        }
      }
      this.renderSingleTableRow(row, cursor.y, pages[pages.length - 1], padding, borderWidth, borderColor);
      cursor.advance(row.height);
    }
  }

  private renderTableRows(
    rows: LayoutTableRow[],
    page: Page,
    padding: number,
    borderWidth: number,
    borderColor: string,
  ): void {
    for (const row of rows) {
      this.renderSingleTableRow(row, row.y, page, padding, borderWidth, borderColor);
    }
  }

  private renderSingleTableRow(
    row: LayoutTableRow,
    atY: number,
    page: Page,
    padding: number,
    borderWidth: number,
    borderColor: string,
  ): void {
    for (const cell of row.cells) {
      const pdfY = this.pageHeight - atY - row.height;

      // Background fill
      if (cell.style.backgroundColor) {
        page.addRect(cell.x, pdfY, cell.width, row.height, cell.style.backgroundColor);
      }

      // Border
      if (borderWidth > 0) {
        page.addRect(cell.x, pdfY, cell.width, row.height, undefined, borderColor, borderWidth);
      }

      // Cell text
      if (cell.text) {
        const resolved = resolveStyle(cell.style);
        const fontName = resolveStandardFont(resolved.fontFamily, resolved.fontWeight, resolved.fontStyle);
        const textY = pdfY + row.height - padding - resolved.fontSize;
        page.addText(cell.text, cell.x + padding, textY, resolved.fontSize, fontName, resolved.color, resolved.fontWeight, resolved.fontStyle);
      }
    }
  }

  private layoutImageElement(
    el: Extract<DocElement, { kind: 'image' }>,
    pages: Page[],
    cursor: Cursor,
  ): void {
    // Default image dimensions if not specified
    const imgW = el.options.width ?? 200;
    const imgH = el.options.height ?? 150;

    const result = layoutImage(
      imgW, imgH,
      el.options,
      this.margins.left, cursor.y, this.contentWidth,
    );

    if (result.totalHeight > this.remainingHeight(cursor)) {
      this.startNewPage(pages, cursor);
    }

    const page = pages[pages.length - 1];
    const pdfY = this.pageHeight - cursor.y - result.height;
    page.addImage(el.data, result.x, pdfY, result.width, result.height);

    if (el.options.caption) {
      const captionY = pdfY - 14;
      const fontName = resolveStandardFont('Helvetica', 'normal', 'italic');
      page.addText(el.options.caption, result.x, captionY, 10, fontName, '#666666', 'normal', 'italic');
    }

    cursor.advance(result.totalHeight);
  }

  private layoutListElement(
    items: ListItem[],
    options: ListOptions,
    pages: Page[],
    cursor: Cursor,
    depth: number,
  ): void {
    const indent = options.indent ?? 20;
    const baseIndent = this.margins.left + indent * depth;
    const bulletWidth = 15;
    const style = mergeStyles(this.defaultStyle, options.style ?? {});

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const itemStyle = mergeStyles(style, item.style ?? {});
      const resolved = resolveStyle(itemStyle);
      const lineH = resolved.fontSize * resolved.lineHeight;

      // Generate bullet/number
      let bullet: string;
      const num = (options.startNumber ?? 1) + i;
      switch (options.type) {
        case 'number': bullet = `${num}.`; break;
        case 'letter': bullet = `${String.fromCharCode(96 + num)}.`; break;
        case 'roman': bullet = `${toRoman(num).toLowerCase()}.`; break;
        default: bullet = options.bulletChar ?? '\u2022'; break;
      }

      // Check page break
      if (lineH > this.remainingHeight(cursor)) {
        this.startNewPage(pages, cursor);
      }

      const page = pages[pages.length - 1];
      const fontName = resolveStandardFont(resolved.fontFamily, resolved.fontWeight, resolved.fontStyle);

      // Render bullet
      const pdfY = this.pageHeight - cursor.y - resolved.fontSize;
      page.addText(bullet, baseIndent, pdfY, resolved.fontSize, fontName, resolved.color);

      // Render text with wrapping
      const textX = baseIndent + bulletWidth;
      const textMaxWidth = this.contentWidth - indent * depth - bulletWidth;
      const textResult = layoutTextBlock(item.text, textMaxWidth, textX, cursor.y, itemStyle);

      for (const line of textResult.lines) {
        const ly = this.pageHeight - line.y - resolved.fontSize;
        page.addText(line.text, line.x, ly, resolved.fontSize, fontName, resolved.color);
      }

      cursor.advance(Math.max(lineH, textResult.height) + 2);

      // Nested children
      if (item.children && item.children.length > 0) {
        this.layoutListElement(item.children, { ...options, startNumber: 1 }, pages, cursor, depth + 1);
      }
    }
  }

  private renderHeaderFooter(page: Page, pageNumber: number, totalPages: number): void {
    if (this.headerConfig) {
      const ctx = this.createPageContext(page, pageNumber, totalPages);
      this.headerConfig.render(ctx);
    }
    if (this.footerConfig) {
      const ctx = this.createPageContext(page, pageNumber, totalPages);
      this.footerConfig.render(ctx);
    }
  }

  private createPageContext(page: Page, pageNumber: number, totalPages: number): PageContext {
    return {
      pageNumber,
      totalPages,
      width: this.pageWidth,
      height: this.pageHeight,
      addText: (text, x, y, style) => {
        const resolved = resolveStyle(style ?? {});
        const fontName = resolveStandardFont(resolved.fontFamily, resolved.fontWeight, resolved.fontStyle);
        // For headers/footers, y is relative to the header/footer area
        // Header: y is from top of page
        // Footer: y is from bottom
        let pdfY: number;
        if (this.headerConfig && y < this.headerConfig.height) {
          pdfY = this.pageHeight - this.margins.top - y - resolved.fontSize;
        } else {
          pdfY = this.margins.bottom + this.footerConfig!.height - y;
        }
        page.addText(text, x, pdfY, resolved.fontSize, fontName, resolved.color);
      },
      addImage: (src, x, y, w, h) => {
        const pdfY = this.pageHeight - this.margins.top - y - h;
        page.addImage(src, x, pdfY, w, h);
      },
      addLine: (x1, y1, x2, y2, lineStyle) => {
        const color = lineStyle?.color ?? '#000000';
        const width = lineStyle?.width ?? 1;
        const pdfY1 = this.pageHeight - this.margins.top - y1;
        const pdfY2 = this.pageHeight - this.margins.top - y2;
        page.addLine(x1, pdfY1, x2, pdfY2, color, width);
      },
    };
  }
}

function toRoman(num: number): string {
  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const syms = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
  let result = '';
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) {
      result += syms[i];
      num -= vals[i];
    }
  }
  return result;
}
