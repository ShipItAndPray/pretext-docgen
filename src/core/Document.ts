import { StyleStack, type StyleConfig, mergeStyles } from './Style.js';
import { Paginator, type PageSize, type Margins, type HeaderFooterConfig, type ListItem, type ListOptions } from './Paginator.js';
import { type TableConfig } from '../layout/TableLayout.js';
import { type ImageOptions } from '../layout/ImageBlock.js';
import { PdfWriter } from '../output/PdfWriter.js';
import { FontManager } from '../fonts/fontManager.js';
import type { PDFMetadata } from '../utils/metadata.js';

// ---- Document element types ----

type DocElement =
  | { kind: 'text'; text: string; style: Partial<StyleConfig> }
  | { kind: 'heading'; text: string; level: number; style: Partial<StyleConfig> }
  | { kind: 'table'; config: TableConfig }
  | { kind: 'image'; data: Uint8Array; options: ImageOptions }
  | { kind: 'list'; items: ListItem[]; options: ListOptions }
  | { kind: 'divider'; style: { color: string; width: number; margin: number } }
  | { kind: 'spacer'; height: number }
  | { kind: 'pageBreak' };

// ---- Options ----

export interface DocumentOptions {
  pageSize?: PageSize | { width: number; height: number };
  margins?: Margins | number;
  defaultFont?: { family?: string; size?: number };
  defaultStyle?: Partial<StyleConfig>;
  metadata?: PDFMetadata;
  header?: HeaderFooterConfig;
  footer?: HeaderFooterConfig;
  compress?: boolean;
}

// ---- DocumentBuilder interface ----

export interface DocumentBuilder {
  addText(text: string, style?: Partial<StyleConfig>): DocumentBuilder;
  addHeading(text: string, level: 1 | 2 | 3 | 4 | 5 | 6, style?: Partial<StyleConfig>): DocumentBuilder;
  addParagraph(text: string, style?: Partial<StyleConfig>): DocumentBuilder;
  addTable(config: TableConfig): DocumentBuilder;
  addImage(src: Uint8Array | string, options?: ImageOptions): DocumentBuilder;
  addList(items: ListItem[], options?: ListOptions): DocumentBuilder;
  addDivider(style?: { color?: string; width?: number; margin?: number }): DocumentBuilder;
  addSpacer(height: number): DocumentBuilder;
  addPageBreak(): DocumentBuilder;
  setHeader(config: HeaderFooterConfig): DocumentBuilder;
  setFooter(config: HeaderFooterConfig): DocumentBuilder;
  registerFont(name: string, data: Uint8Array, options?: { weight?: string; style?: string }): DocumentBuilder;
  pushStyle(style: Partial<StyleConfig>): DocumentBuilder;
  popStyle(): DocumentBuilder;
  build(): Promise<Uint8Array>;
  buildBase64(): Promise<string>;
  getPageCount(): number;
}

// ---- Implementation ----

class DocumentBuilderImpl implements DocumentBuilder {
  private elements: DocElement[] = [];
  private styleStack = new StyleStack();
  private fontManager = new FontManager();
  private options: DocumentOptions;
  private headerConfig?: HeaderFooterConfig;
  private footerConfig?: HeaderFooterConfig;
  private cachedPageCount = 0;

  constructor(options: DocumentOptions = {}) {
    this.options = options;
    this.headerConfig = options.header;
    this.footerConfig = options.footer;

    if (options.defaultStyle) {
      this.styleStack.push(options.defaultStyle);
    }
    if (options.defaultFont) {
      this.styleStack.push({
        fontFamily: options.defaultFont.family,
        fontSize: options.defaultFont.size,
      });
    }
  }

  addText(text: string, style?: Partial<StyleConfig>): DocumentBuilder {
    this.elements.push({
      kind: 'text',
      text,
      style: this.styleStack.resolve(style),
    });
    return this;
  }

  addHeading(text: string, level: 1 | 2 | 3 | 4 | 5 | 6, style?: Partial<StyleConfig>): DocumentBuilder {
    this.elements.push({
      kind: 'heading',
      text,
      level,
      style: this.styleStack.resolve(style),
    });
    return this;
  }

  addParagraph(text: string, style?: Partial<StyleConfig>): DocumentBuilder {
    return this.addText(text, { marginBottom: 8, ...style });
  }

  addTable(config: TableConfig): DocumentBuilder {
    this.elements.push({ kind: 'table', config });
    return this;
  }

  addImage(src: Uint8Array | string, options?: ImageOptions): DocumentBuilder {
    let data: Uint8Array;
    if (typeof src === 'string') {
      // Assume base64
      const binary = atob(src);
      data = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        data[i] = binary.charCodeAt(i);
      }
    } else {
      data = src;
    }
    this.elements.push({ kind: 'image', data, options: options ?? {} });
    return this;
  }

  addList(items: ListItem[], options?: ListOptions): DocumentBuilder {
    this.elements.push({
      kind: 'list',
      items,
      options: options ?? { type: 'bullet' },
    });
    return this;
  }

  addDivider(style?: { color?: string; width?: number; margin?: number }): DocumentBuilder {
    this.elements.push({
      kind: 'divider',
      style: {
        color: style?.color ?? '#cccccc',
        width: style?.width ?? 0.5,
        margin: style?.margin ?? 10,
      },
    });
    return this;
  }

  addSpacer(height: number): DocumentBuilder {
    this.elements.push({ kind: 'spacer', height });
    return this;
  }

  addPageBreak(): DocumentBuilder {
    this.elements.push({ kind: 'pageBreak' });
    return this;
  }

  setHeader(config: HeaderFooterConfig): DocumentBuilder {
    this.headerConfig = config;
    return this;
  }

  setFooter(config: HeaderFooterConfig): DocumentBuilder {
    this.footerConfig = config;
    return this;
  }

  registerFont(name: string, data: Uint8Array, options?: { weight?: string; style?: string }): DocumentBuilder {
    this.fontManager.registerCustomFont(name, data, options);
    return this;
  }

  pushStyle(style: Partial<StyleConfig>): DocumentBuilder {
    this.styleStack.push(style);
    return this;
  }

  popStyle(): DocumentBuilder {
    this.styleStack.pop();
    return this;
  }

  async build(): Promise<Uint8Array> {
    const paginator = new Paginator(
      this.options.pageSize ?? 'letter',
      this.options.margins,
      this.styleStack.current(),
      this.headerConfig,
      this.footerConfig,
    );

    const pages = paginator.paginate(this.elements);
    this.cachedPageCount = pages.length;

    const writer = new PdfWriter(this.fontManager);
    return writer.write(pages, this.options.metadata, this.options.compress);
  }

  async buildBase64(): Promise<string> {
    const bytes = await this.build();
    // Universal base64 encoding
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    if (typeof btoa === 'function') {
      return btoa(binary);
    }
    // Node.js fallback
    return Buffer.from(bytes).toString('base64');
  }

  getPageCount(): number {
    return this.cachedPageCount;
  }
}

/**
 * Create a new document builder with fluent API.
 *
 * @example
 * ```ts
 * const pdf = await createDocument({ pageSize: 'a4' })
 *   .addHeading('Hello World', 1)
 *   .addParagraph('This is a paragraph.')
 *   .addTable({ rows: [[{ text: 'A' }, { text: 'B' }]] })
 *   .build();
 * ```
 */
export function createDocument(options?: DocumentOptions): DocumentBuilder {
  return new DocumentBuilderImpl(options);
}
