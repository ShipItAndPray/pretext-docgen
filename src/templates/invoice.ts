import { createDocument } from '../core/Document.js';
import type { StyleConfig } from '../core/Style.js';

export interface InvoiceData {
  company: { name: string; address: string; logo?: Uint8Array; email?: string; phone?: string; website?: string };
  client: { name: string; address: string; email?: string };
  invoiceNumber: string;
  date: string;
  dueDate: string;
  items: Array<{ description: string; quantity: number; unitPrice: number; tax?: number }>;
  notes?: string;
  terms?: string;
  currency?: string;
  taxRate?: number;
  discount?: number;
}

export async function createInvoice(data: InvoiceData): Promise<Uint8Array> {
  const cur = data.currency ?? '$';

  // Calculate totals
  const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const discount = data.discount ? subtotal * data.discount : 0;
  const taxable = subtotal - discount;
  const tax = data.taxRate ? taxable * data.taxRate : 0;
  const total = taxable + tax;

  const fmt = (n: number) => `${cur}${n.toFixed(2)}`;

  const doc = createDocument({
    pageSize: 'letter',
    margins: { top: 50, right: 50, bottom: 50, left: 50 },
    metadata: {
      title: `Invoice ${data.invoiceNumber}`,
      creator: '@shipitandpray/pretext-docgen',
    },
  });

  // Company name as header
  doc.addHeading(data.company.name, 1, { fontSize: 22, color: '#1a237e' });

  // Company contact info
  const companyLines = [data.company.address];
  if (data.company.email) companyLines.push(data.company.email);
  if (data.company.phone) companyLines.push(data.company.phone);
  if (data.company.website) companyLines.push(data.company.website);
  doc.addText(companyLines.join('\n'), { fontSize: 9, color: '#666666', marginBottom: 16 });

  doc.addDivider({ color: '#1a237e', width: 2, margin: 8 });

  // INVOICE title
  doc.addHeading('INVOICE', 2, { fontSize: 28, color: '#1a237e', textAlign: 'right', marginBottom: 4 });

  // Invoice details
  doc.addText(`Invoice #: ${data.invoiceNumber}`, { fontSize: 10, textAlign: 'right' });
  doc.addText(`Date: ${data.date}`, { fontSize: 10, textAlign: 'right' });
  doc.addText(`Due Date: ${data.dueDate}`, { fontSize: 10, textAlign: 'right', marginBottom: 16 });

  // Bill To
  doc.addHeading('Bill To:', 4, { fontSize: 11, color: '#333333' });
  doc.addText(data.client.name, { fontSize: 11, fontWeight: 'bold' });
  doc.addText(data.client.address, { fontSize: 10, color: '#444444' });
  if (data.client.email) {
    doc.addText(data.client.email, { fontSize: 10, color: '#444444' });
  }
  doc.addSpacer(16);

  // Items table
  const rows = data.items.map((item) => [
    { text: item.description },
    { text: String(item.quantity), style: { textAlign: 'center' as const } },
    { text: fmt(item.unitPrice), style: { textAlign: 'right' as const } },
    { text: fmt(item.quantity * item.unitPrice), style: { textAlign: 'right' as const } },
  ]);

  doc.addTable({
    headers: [
      { text: 'Description' },
      { text: 'Qty', style: { textAlign: 'center' } },
      { text: 'Unit Price', style: { textAlign: 'right' } },
      { text: 'Amount', style: { textAlign: 'right' } },
    ],
    rows,
    columnWidths: ['*', 60, 90, 90],
    style: {
      headerStyle: { backgroundColor: '#1a237e', color: '#ffffff', fontWeight: 'bold', fontSize: 10 },
      rowStyle: { fontSize: 10 },
      alternateRowStyle: { backgroundColor: '#f5f5f5', fontSize: 10 },
      cellPadding: 8,
      borderWidth: 0.5,
      borderColor: '#e0e0e0',
    },
    repeatHeaderOnNewPage: true,
  });

  doc.addSpacer(12);

  // Totals
  const rightAlignBold: Partial<StyleConfig> = { textAlign: 'right', fontWeight: 'bold', fontSize: 11 };
  const rightAlign: Partial<StyleConfig> = { textAlign: 'right', fontSize: 10 };

  doc.addText(`Subtotal: ${fmt(subtotal)}`, rightAlign);
  if (data.discount) {
    doc.addText(`Discount (${(data.discount * 100).toFixed(0)}%): -${fmt(discount)}`, rightAlign);
  }
  if (data.taxRate) {
    doc.addText(`Tax (${(data.taxRate * 100).toFixed(1)}%): ${fmt(tax)}`, rightAlign);
  }
  doc.addDivider({ color: '#1a237e', width: 1, margin: 4 });
  doc.addText(`Total: ${fmt(total)}`, { ...rightAlignBold, fontSize: 16, color: '#1a237e' });

  // Notes and terms
  if (data.notes) {
    doc.addSpacer(24);
    doc.addHeading('Notes', 4, { color: '#666666' });
    doc.addText(data.notes, { fontSize: 10, color: '#666666' });
  }

  if (data.terms) {
    doc.addSpacer(12);
    doc.addHeading('Terms & Conditions', 4, { color: '#666666' });
    doc.addText(data.terms, { fontSize: 9, color: '#888888' });
  }

  return doc.build();
}
