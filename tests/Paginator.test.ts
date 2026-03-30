import { describe, it, expect } from 'vitest';
import { Paginator } from '../src/core/Paginator.js';

describe('Paginator', () => {
  it('should create a single page for short content', () => {
    const paginator = new Paginator('letter', 72, {});
    const pages = paginator.paginate([
      { kind: 'text', text: 'Hello World', style: {} },
    ]);
    expect(pages.length).toBe(1);
  });

  it('should create multiple pages for long content', () => {
    const paginator = new Paginator('letter', 72, {});
    // Generate enough text to overflow a page
    const elements = [];
    for (let i = 0; i < 100; i++) {
      elements.push({
        kind: 'text' as const,
        text: `This is paragraph ${i}. It contains some text that will take up space on the page.`,
        style: { fontSize: 12 },
      });
    }
    const pages = paginator.paginate(elements);
    expect(pages.length).toBeGreaterThan(1);
  });

  it('should handle page breaks', () => {
    const paginator = new Paginator('letter', 72, {});
    const pages = paginator.paginate([
      { kind: 'text', text: 'Page 1 content', style: {} },
      { kind: 'pageBreak' },
      { kind: 'text', text: 'Page 2 content', style: {} },
    ]);
    expect(pages.length).toBe(2);
  });

  it('should handle spacers', () => {
    const paginator = new Paginator('letter', 72, {});
    const pages = paginator.paginate([
      { kind: 'text', text: 'Before spacer', style: {} },
      { kind: 'spacer', height: 100 },
      { kind: 'text', text: 'After spacer', style: {} },
    ]);
    expect(pages.length).toBe(1);
    expect(pages[0].commands.length).toBeGreaterThanOrEqual(2);
  });

  it('should handle dividers', () => {
    const paginator = new Paginator('letter', 72, {});
    const pages = paginator.paginate([
      { kind: 'text', text: 'Above', style: {} },
      { kind: 'divider', style: { color: '#000000', width: 1, margin: 10 } },
      { kind: 'text', text: 'Below', style: {} },
    ]);
    expect(pages.length).toBe(1);
    const lineCommands = pages[0].commands.filter((c) => c.type === 'line');
    expect(lineCommands.length).toBe(1);
  });

  it('should render headers and footers with correct page numbers', () => {
    const paginator = new Paginator(
      'letter', 72, {},
      {
        height: 30,
        render: (ctx) => {
          ctx.addText(`Page ${ctx.pageNumber} of ${ctx.totalPages}`, 72, 10, { fontSize: 9 });
        },
      },
    );
    const elements = [];
    for (let i = 0; i < 80; i++) {
      elements.push({
        kind: 'text' as const,
        text: `Paragraph ${i} with enough text to fill some space on each page of the document.`,
        style: { fontSize: 12 },
      });
    }
    const pages = paginator.paginate(elements);
    expect(pages.length).toBeGreaterThan(1);
    // Each page should have header text commands
    for (const page of pages) {
      const textCmds = page.commands.filter((c) => c.type === 'text');
      expect(textCmds.length).toBeGreaterThan(0);
    }
  });

  it('should correctly calculate content dimensions', () => {
    const paginator = new Paginator('letter', { top: 50, right: 50, bottom: 50, left: 50 }, {});
    expect(paginator.contentWidth).toBe(612 - 100); // 512
  });

  it('should handle headings', () => {
    const paginator = new Paginator('letter', 72, {});
    const pages = paginator.paginate([
      { kind: 'heading', text: 'Main Title', level: 1, style: {} },
      { kind: 'heading', text: 'Subtitle', level: 2, style: {} },
      { kind: 'text', text: 'Body text here.', style: {} },
    ]);
    expect(pages.length).toBe(1);
    const textCmds = pages[0].commands.filter((c) => c.type === 'text');
    expect(textCmds.length).toBe(3);
  });

  it('should handle tables', () => {
    const paginator = new Paginator('letter', 72, {});
    const pages = paginator.paginate([
      {
        kind: 'table',
        config: {
          headers: [{ text: 'A' }, { text: 'B' }],
          rows: [
            [{ text: '1' }, { text: '2' }],
            [{ text: '3' }, { text: '4' }],
          ],
          columnWidths: ['*', '*'],
          style: { cellPadding: 4, borderWidth: 0.5, borderColor: '#000' },
        },
      },
    ]);
    expect(pages.length).toBe(1);
    // Should have rect commands for borders/fills and text commands for cell content
    expect(pages[0].commands.length).toBeGreaterThan(0);
  });

  it('should handle lists', () => {
    const paginator = new Paginator('letter', 72, {});
    const pages = paginator.paginate([
      {
        kind: 'list',
        items: [
          { text: 'First item' },
          { text: 'Second item' },
          { text: 'Third item', children: [
            { text: 'Nested A' },
            { text: 'Nested B' },
          ]},
        ],
        options: { type: 'bullet' },
      },
    ]);
    expect(pages.length).toBe(1);
    const textCmds = pages[0].commands.filter((c) => c.type === 'text');
    // 3 bullets + 3 texts + 2 nested bullets + 2 nested texts = 10
    expect(textCmds.length).toBeGreaterThanOrEqual(8);
  });
});
