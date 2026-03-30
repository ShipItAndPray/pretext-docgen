import { createInvoice } from '../src/templates/invoice.js';
import { writeFile } from 'fs/promises';

async function main() {
  const pdf = await createInvoice({
    company: {
      name: 'Acme Corp',
      address: '123 Main St, Dallas, TX 75201',
      phone: '(555) 123-4567',
      website: 'https://acme.example.com',
    },
    client: {
      name: 'Widget Inc',
      address: '456 Oak Ave, Austin, TX 78701',
    },
    invoiceNumber: 'INV-2026-0042',
    date: '2026-03-29',
    dueDate: '2026-04-28',
    items: [
      { description: 'Web Development Services', quantity: 40, unitPrice: 150 },
      { description: 'UI/UX Design', quantity: 20, unitPrice: 125 },
      { description: 'Cloud Hosting (Monthly)', quantity: 1, unitPrice: 299 },
    ],
    taxRate: 0.0825,
    notes: 'Thank you for your business!',
    terms: 'Net 30. Late payments subject to 1.5% monthly interest.',
    currency: '$',
  });

  await writeFile('invoice-example.pdf', pdf);
  console.log('Generated invoice-example.pdf (%d bytes)', pdf.length);
}

main().catch(console.error);
