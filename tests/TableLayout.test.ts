import { describe, it, expect } from 'vitest';
import { resolveColumnWidths, layoutTable, type TableConfig } from '../src/layout/TableLayout.js';

describe('TableLayout', () => {
  it('should resolve fixed column widths', () => {
    const config: TableConfig = {
      rows: [[{ text: 'A' }, { text: 'B' }]],
      columnWidths: [100, 200],
    };
    const widths = resolveColumnWidths(config, 500, {});
    expect(widths).toEqual([100, 200]);
  });

  it('should distribute flex widths equally', () => {
    const config: TableConfig = {
      rows: [[{ text: 'A' }, { text: 'B' }, { text: 'C' }]],
      columnWidths: ['*', '*', '*'],
    };
    const widths = resolveColumnWidths(config, 300, {});
    expect(widths[0]).toBeCloseTo(100, 1);
    expect(widths[1]).toBeCloseTo(100, 1);
    expect(widths[2]).toBeCloseTo(100, 1);
  });

  it('should handle mixed fixed and flex widths', () => {
    const config: TableConfig = {
      rows: [[{ text: 'A' }, { text: 'B' }, { text: 'C' }]],
      columnWidths: [100, '*', '*'],
    };
    const widths = resolveColumnWidths(config, 500, {});
    expect(widths[0]).toBe(100);
    expect(widths[1]).toBeCloseTo(200, 1);
    expect(widths[2]).toBeCloseTo(200, 1);
  });

  it('should auto-size columns based on content', () => {
    const config: TableConfig = {
      rows: [[{ text: 'Short' }, { text: 'A much longer piece of text' }]],
      columnWidths: ['auto', 'auto'],
    };
    const widths = resolveColumnWidths(config, 500, { fontSize: 12 });
    expect(widths[1]).toBeGreaterThan(widths[0]);
  });

  it('should layout a table with header and rows', () => {
    const config: TableConfig = {
      headers: [{ text: 'Name' }, { text: 'Value' }],
      rows: [
        [{ text: 'Alpha' }, { text: '100' }],
        [{ text: 'Beta' }, { text: '200' }],
      ],
      columnWidths: ['*', '*'],
      style: { cellPadding: 4 },
    };
    const result = layoutTable(config, 50, 100, 400, {});
    expect(result.rows.length).toBe(3); // 1 header + 2 data
    expect(result.totalHeight).toBeGreaterThan(0);
    expect(result.rows[0].isHeader).toBe(true);
    expect(result.rows[1].isHeader).toBe(false);
  });

  it('should calculate row height from tallest cell', () => {
    const config: TableConfig = {
      rows: [[
        { text: 'Short' },
        { text: 'This is a very long text that will need to wrap into multiple lines in a narrow column' },
      ]],
      columnWidths: [200, 100],
      style: { cellPadding: 4 },
    };
    const result = layoutTable(config, 0, 0, 300, { fontSize: 12 });
    // The second cell wraps, so row height should be > single line
    expect(result.rows[0].height).toBeGreaterThan(20);
  });
});
