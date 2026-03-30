// Core
export { createDocument } from './core/Document.js';
export type { DocumentOptions, DocumentBuilder } from './core/Document.js';
export type { StyleConfig } from './core/Style.js';
export type {
  PageSize,
  Margins,
  HeaderFooterConfig,
  PageContext,
  ListItem,
  ListOptions,
} from './core/Paginator.js';

// Layout
export type { TableConfig, TableCell, TableRow, TableStyle } from './layout/TableLayout.js';
export type { ImageOptions } from './layout/ImageBlock.js';
export { layoutTextBlock, measureTextHeight } from './layout/TextBlock.js';
export { layoutTable, resolveColumnWidths } from './layout/TableLayout.js';
export { layoutImage, detectImageFormat } from './layout/ImageBlock.js';

// Templates
export { createInvoice } from './templates/invoice.js';
export type { InvoiceData } from './templates/invoice.js';
export { createReport } from './templates/report.js';
export type { ReportData } from './templates/report.js';
export { createResume } from './templates/resume.js';
export type { ResumeData } from './templates/resume.js';

// Utilities
export { convertUnits, toPt } from './utils/units.js';
export { parseColor } from './utils/color.js';
export { mergePDFs } from './utils/merge.js';
export type { PDFMetadata } from './utils/metadata.js';

// Fonts
export { measureTextWidth, resolveStandardFont, getStandardFontMetrics } from './fonts/standardFonts.js';
