import { describe, it, expect } from 'vitest';
import { createDocument } from '../src/core/Document.js';
import { PDFDocument } from 'pdf-lib';

describe('Document Builder', () => {
  it('should create a valid PDF with fluent API', async () => {
    const pdf = await createDocument({ pageSize: 'letter' })
      .addHeading('Test Document', 1)
      .addParagraph('This is a test paragraph.')
      .build();

    expect(pdf).toBeInstanceOf(Uint8Array);
    expect(pdf.length).toBeGreaterThan(0);

    // Verify it's a valid PDF
    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBe(1);
  });

  it('should support all page sizes', async () => {
    for (const size of ['letter', 'a4', 'a3', 'a5', 'legal', 'tabloid'] as const) {
      const pdf = await createDocument({ pageSize: size })
        .addText('Hello')
        .build();
      const doc = await PDFDocument.load(pdf);
      expect(doc.getPageCount()).toBeGreaterThanOrEqual(1);
    }
  });

  it('should support custom page dimensions', async () => {
    const pdf = await createDocument({ pageSize: { width: 300, height: 400 } })
      .addText('Small page')
      .build();
    const doc = await PDFDocument.load(pdf);
    const page = doc.getPage(0);
    expect(page.getWidth()).toBeCloseTo(300, 0);
    expect(page.getHeight()).toBeCloseTo(400, 0);
  });

  it('should set metadata', async () => {
    const pdf = await createDocument({
      metadata: { title: 'My Doc', author: 'Test Author' },
    })
      .addText('Content')
      .build();
    const doc = await PDFDocument.load(pdf);
    expect(doc.getTitle()).toBe('My Doc');
    expect(doc.getAuthor()).toBe('Test Author');
  });

  it('should handle tables', async () => {
    const pdf = await createDocument()
      .addTable({
        headers: [{ text: 'Col A' }, { text: 'Col B' }],
        rows: [
          [{ text: 'R1A' }, { text: 'R1B' }],
          [{ text: 'R2A' }, { text: 'R2B' }],
        ],
        columnWidths: ['*', '*'],
        style: { cellPadding: 4, borderWidth: 0.5, borderColor: '#000' },
      })
      .build();

    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBe(1);
  });

  it('should handle page breaks and produce multiple pages', async () => {
    const pdf = await createDocument()
      .addText('Page 1')
      .addPageBreak()
      .addText('Page 2')
      .addPageBreak()
      .addText('Page 3')
      .build();

    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBe(3);
  });

  it('should chain all methods fluently', async () => {
    const builder = createDocument({ pageSize: 'a4', margins: 50 })
      .addHeading('Title', 1)
      .addParagraph('Paragraph')
      .addText('Plain text')
      .addDivider()
      .addSpacer(20)
      .addList([{ text: 'Item 1' }, { text: 'Item 2' }], { type: 'bullet' })
      .addTable({ rows: [[{ text: 'A' }]], columnWidths: ['*'] })
      .addPageBreak()
      .addHeading('Page 2', 2);

    const pdf = await builder.build();
    expect(pdf).toBeInstanceOf(Uint8Array);
    expect(pdf.length).toBeGreaterThan(0);
  });

  it('should support style push/pop', async () => {
    const pdf = await createDocument()
      .pushStyle({ color: '#ff0000', fontSize: 16 })
      .addText('Red large text')
      .popStyle()
      .addText('Default text')
      .build();

    expect(pdf).toBeInstanceOf(Uint8Array);
  });

  it('should build base64 output', async () => {
    const b64 = await createDocument()
      .addText('Hello')
      .buildBase64();

    expect(typeof b64).toBe('string');
    expect(b64.length).toBeGreaterThan(0);
    // Should be valid base64
    const decoded = Buffer.from(b64, 'base64');
    expect(decoded[0]).toBe(0x25); // '%' - start of %PDF
  });

  it('should handle headers and footers', async () => {
    const pdf = await createDocument()
      .setHeader({
        height: 30,
        render: (ctx) => {
          ctx.addText(`Page ${ctx.pageNumber}`, 72, 10, { fontSize: 9 });
        },
      })
      .setFooter({
        height: 30,
        render: (ctx) => {
          ctx.addText('Footer', 72, 15, { fontSize: 9 });
        },
      })
      .addText('Content')
      .build();

    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBe(1);
  });
});
