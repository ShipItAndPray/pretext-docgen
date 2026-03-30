import { describe, it, expect } from 'vitest';
import { layoutTextBlock, measureTextHeight } from '../src/layout/TextBlock.js';

describe('TextBlock', () => {
  it('should layout single line text', () => {
    const result = layoutTextBlock('Hello World', 500, 0, 0, { fontSize: 12 });
    expect(result.lines.length).toBe(1);
    expect(result.lines[0].text).toBe('Hello World');
    expect(result.height).toBeGreaterThan(0);
  });

  it('should wrap long text into multiple lines', () => {
    const longText = 'This is a fairly long paragraph that should definitely wrap across multiple lines when the available width is restricted to a narrow column.';
    const result = layoutTextBlock(longText, 200, 0, 0, { fontSize: 12 });
    expect(result.lines.length).toBeGreaterThan(1);
    // All original words should be present across all lines
    const allText = result.lines.map((l) => l.text).join(' ');
    expect(allText).toContain('paragraph');
    expect(allText).toContain('narrow');
  });

  it('should handle empty text', () => {
    const result = layoutTextBlock('', 500, 0, 0, { fontSize: 12 });
    expect(result.lines.length).toBe(0);
    expect(result.height).toBe(0);
  });

  it('should handle single word', () => {
    const result = layoutTextBlock('Hello', 500, 0, 0, { fontSize: 12 });
    expect(result.lines.length).toBe(1);
    expect(result.lines[0].text).toBe('Hello');
  });

  it('should respect text alignment - center', () => {
    const result = layoutTextBlock('Hi', 500, 0, 0, { fontSize: 12, textAlign: 'center' });
    expect(result.lines[0].x).toBeGreaterThan(0);
  });

  it('should respect text alignment - right', () => {
    const result = layoutTextBlock('Hi', 500, 0, 0, { fontSize: 12, textAlign: 'right' });
    expect(result.lines[0].x).toBeGreaterThan(0);
  });

  it('should compute line height correctly', () => {
    const result = layoutTextBlock('Line 1 Line 2', 50, 0, 0, { fontSize: 12, lineHeight: 1.5 });
    if (result.lines.length >= 2) {
      const gap = result.lines[1].y - result.lines[0].y;
      expect(gap).toBeCloseTo(18, 0); // 12 * 1.5 = 18
    }
  });

  it('measureTextHeight should return correct height', () => {
    const h = measureTextHeight('Hello World', 500, { fontSize: 12, lineHeight: 1.2 });
    expect(h).toBeCloseTo(14.4, 1); // single line: 12 * 1.2
  });
});
