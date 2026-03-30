import { describe, it, expect } from 'vitest';
import { createDocument } from '../src/core/Document.js';
import { mergePDFs } from '../src/utils/merge.js';
import { PDFDocument } from 'pdf-lib';

describe('PDF Merge', () => {
  it('should merge two PDFs into one', async () => {
    const pdf1 = await createDocument()
      .addText('Document 1')
      .build();

    const pdf2 = await createDocument()
      .addText('Document 2')
      .addPageBreak()
      .addText('Document 2 Page 2')
      .build();

    const merged = await mergePDFs([pdf1, pdf2]);
    const doc = await PDFDocument.load(merged);
    expect(doc.getPageCount()).toBe(3); // 1 from pdf1 + 2 from pdf2
  });

  it('should handle merging a single PDF', async () => {
    const pdf = await createDocument()
      .addText('Only doc')
      .build();

    const merged = await mergePDFs([pdf]);
    const doc = await PDFDocument.load(merged);
    expect(doc.getPageCount()).toBe(1);
  });
});
