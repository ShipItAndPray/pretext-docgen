import { createDocument } from '../core/Document.js';

export interface ReportData {
  title: string;
  subtitle?: string;
  author?: string;
  date?: string;
  logo?: Uint8Array;
  sections: Array<{
    title: string;
    content: string;
    subsections?: Array<{ title: string; content: string }>;
  }>;
  includeTableOfContents?: boolean;
  headerText?: string;
  footerText?: string;
}

export async function createReport(data: ReportData): Promise<Uint8Array> {
  const doc = createDocument({
    pageSize: 'a4',
    margins: { top: 72, right: 72, bottom: 72, left: 72 },
    metadata: {
      title: data.title,
      author: data.author,
      creator: '@shipitandpray/pretext-docgen',
    },
  });

  // Header/footer
  if (data.headerText) {
    doc.setHeader({
      height: 30,
      render: (ctx) => {
        ctx.addText(data.headerText!, 72, 10, { fontSize: 8, color: '#999999' });
        ctx.addLine(72, 25, ctx.width - 72, 25, { color: '#dddddd', width: 0.5 });
      },
    });
  }

  doc.setFooter({
    height: 30,
    render: (ctx) => {
      const text = data.footerText
        ? `${data.footerText} | Page ${ctx.pageNumber} of ${ctx.totalPages}`
        : `Page ${ctx.pageNumber} of ${ctx.totalPages}`;
      ctx.addText(text, ctx.width / 2 - 40, 15, { fontSize: 8, color: '#999999' });
    },
  });

  // Cover page
  doc.addSpacer(120);
  doc.addHeading(data.title, 1, { fontSize: 32, textAlign: 'center', color: '#1a237e' });

  if (data.subtitle) {
    doc.addSpacer(12);
    doc.addText(data.subtitle, { fontSize: 16, textAlign: 'center', color: '#666666' });
  }

  doc.addSpacer(40);

  if (data.author) {
    doc.addText(data.author, { fontSize: 14, textAlign: 'center', color: '#333333' });
  }
  if (data.date) {
    doc.addText(data.date, { fontSize: 12, textAlign: 'center', color: '#666666' });
  }

  doc.addPageBreak();

  // Table of Contents (simplified)
  if (data.includeTableOfContents) {
    doc.addHeading('Table of Contents', 1, { fontSize: 20, color: '#1a237e', marginBottom: 16 });

    for (let i = 0; i < data.sections.length; i++) {
      const section = data.sections[i];
      doc.addText(`${i + 1}. ${section.title}`, { fontSize: 12, marginBottom: 4 });

      if (section.subsections) {
        for (let j = 0; j < section.subsections.length; j++) {
          doc.addText(`    ${i + 1}.${j + 1} ${section.subsections[j].title}`, {
            fontSize: 11,
            color: '#444444',
            marginBottom: 2,
            marginLeft: 20,
          });
        }
      }
    }

    doc.addPageBreak();
  }

  // Sections
  for (let i = 0; i < data.sections.length; i++) {
    const section = data.sections[i];
    doc.addHeading(`${i + 1}. ${section.title}`, 1, {
      fontSize: 20,
      color: '#1a237e',
      marginTop: 20,
      marginBottom: 12,
    });
    doc.addParagraph(section.content, { fontSize: 11, lineHeight: 1.5 });

    if (section.subsections) {
      for (let j = 0; j < section.subsections.length; j++) {
        const sub = section.subsections[j];
        doc.addHeading(`${i + 1}.${j + 1} ${sub.title}`, 2, {
          fontSize: 16,
          color: '#333333',
          marginTop: 14,
          marginBottom: 8,
        });
        doc.addParagraph(sub.content, { fontSize: 11, lineHeight: 1.5 });
      }
    }
  }

  return doc.build();
}
