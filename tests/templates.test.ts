import { describe, it, expect } from 'vitest';
import { createInvoice } from '../src/templates/invoice.js';
import { createReport } from '../src/templates/report.js';
import { createResume } from '../src/templates/resume.js';
import { PDFDocument } from 'pdf-lib';

describe('Invoice Template', () => {
  it('should generate a valid invoice PDF', async () => {
    const pdf = await createInvoice({
      company: {
        name: 'Acme Corp',
        address: '123 Main St, Dallas, TX 75201',
        phone: '(555) 123-4567',
      },
      client: {
        name: 'Widget Inc',
        address: '456 Oak Ave, Austin, TX 78701',
      },
      invoiceNumber: 'INV-001',
      date: '2026-03-29',
      dueDate: '2026-04-28',
      items: [
        { description: 'Web Development', quantity: 40, unitPrice: 150 },
        { description: 'UI/UX Design', quantity: 20, unitPrice: 125 },
        { description: 'Hosting', quantity: 1, unitPrice: 299 },
      ],
      taxRate: 0.0825,
      notes: 'Thank you for your business!',
      terms: 'Net 30.',
      currency: '$',
    });

    expect(pdf).toBeInstanceOf(Uint8Array);
    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(1);
    expect(doc.getTitle()).toBe('Invoice INV-001');
  });

  it('should handle invoice without optional fields', async () => {
    const pdf = await createInvoice({
      company: { name: 'Test Co', address: '1 Test St' },
      client: { name: 'Client', address: '2 Client St' },
      invoiceNumber: 'INV-002',
      date: '2026-01-01',
      dueDate: '2026-02-01',
      items: [{ description: 'Service', quantity: 1, unitPrice: 100 }],
    });
    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(1);
  });
});

describe('Report Template', () => {
  it('should generate a valid report PDF', async () => {
    const pdf = await createReport({
      title: 'Q4 Financial Report',
      subtitle: 'Fiscal Year 2026',
      author: 'Finance Team',
      date: 'March 2026',
      sections: [
        {
          title: 'Revenue',
          content: 'Revenue grew by 21% quarter over quarter, driven primarily by enterprise deals.',
          subsections: [
            { title: 'Enterprise', content: 'Three new enterprise accounts signed in Q4.' },
            { title: 'SMB', content: 'SMB segment remained flat.' },
          ],
        },
        {
          title: 'Expenses',
          content: 'Operating expenses increased by 6%, primarily due to new hires.',
        },
      ],
      includeTableOfContents: true,
      headerText: 'Confidential',
    });

    expect(pdf).toBeInstanceOf(Uint8Array);
    const doc = await PDFDocument.load(pdf);
    // Cover page + TOC + content pages
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(2);
  });
});

describe('Resume Template', () => {
  it('should generate a valid resume PDF', async () => {
    const pdf = await createResume({
      name: 'Jane Smith',
      title: 'Senior Software Engineer',
      email: 'contact [at] janesmith.dev',
      phone: '(555) 987-6543',
      location: 'San Francisco, CA',
      github: 'github.com/janesmith',
      linkedin: 'linkedin.com/in/janesmith',
      summary: 'Full-stack engineer with 8 years of experience building scalable web applications.',
      experience: [
        {
          company: 'TechCorp',
          title: 'Senior Software Engineer',
          startDate: 'Jan 2022',
          endDate: 'Present',
          bullets: [
            'Led migration of monolithic Rails app to microservices',
            'Built real-time data pipeline processing 10M events/day',
          ],
        },
        {
          company: 'StartupXYZ',
          title: 'Software Engineer',
          startDate: 'Jun 2018',
          endDate: 'Dec 2021',
          bullets: [
            'Developed core payment processing system',
            'Reduced API latency by 40%',
          ],
        },
      ],
      education: [
        { school: 'MIT', degree: 'BS Computer Science', graduationDate: '2018' },
      ],
      skills: ['TypeScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'AWS', 'Docker'],
    });

    expect(pdf).toBeInstanceOf(Uint8Array);
    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(1);
    expect(doc.getTitle()).toBe('Jane Smith - Resume');
  });
});
