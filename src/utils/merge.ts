import { PDFDocument } from 'pdf-lib';

/**
 * Merge multiple PDFs into a single PDF document.
 */
export async function mergePDFs(pdfs: Uint8Array[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();

  for (const pdfBytes of pdfs) {
    const doc = await PDFDocument.load(pdfBytes);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    for (const page of pages) {
      merged.addPage(page);
    }
  }

  return merged.save();
}
