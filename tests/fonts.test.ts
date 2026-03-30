import { describe, it, expect } from 'vitest';
import { measureTextWidth, resolveStandardFont, getStandardFontMetrics } from '../src/fonts/standardFonts.js';

describe('Standard Fonts', () => {
  it('should measure text width for Helvetica', () => {
    const w = measureTextWidth('Hello', 'Helvetica', 12);
    expect(w).toBeGreaterThan(0);
    expect(w).toBeLessThan(100);
  });

  it('should measure wider text as larger', () => {
    const short = measureTextWidth('Hi', 'Helvetica', 12);
    const long = measureTextWidth('Hello World', 'Helvetica', 12);
    expect(long).toBeGreaterThan(short);
  });

  it('should scale width with font size', () => {
    const small = measureTextWidth('Hello', 'Helvetica', 10);
    const large = measureTextWidth('Hello', 'Helvetica', 20);
    expect(large).toBeCloseTo(small * 2, 1);
  });

  it('should measure bold text differently', () => {
    const normal = measureTextWidth('Hello', 'Helvetica', 12);
    const bold = measureTextWidth('Hello', 'Helvetica-Bold', 12);
    // Bold is typically slightly wider
    expect(bold).not.toBe(normal);
  });

  it('should resolve standard font names', () => {
    expect(resolveStandardFont('Helvetica')).toBe('Helvetica');
    expect(resolveStandardFont('Helvetica', 'bold')).toBe('Helvetica-Bold');
    expect(resolveStandardFont('Helvetica', 'bold', 'italic')).toBe('Helvetica-BoldOblique');
    expect(resolveStandardFont('Times', undefined, 'italic')).toBe('Times-Italic');
    expect(resolveStandardFont('Courier')).toBe('Courier');
    expect(resolveStandardFont('monospace')).toBe('Courier');
    expect(resolveStandardFont('serif')).toBe('Times-Roman');
  });

  it('should return font metrics for standard fonts', () => {
    const metrics = getStandardFontMetrics('Helvetica');
    expect(metrics).toBeDefined();
    expect(metrics!.avgCharWidth).toBeGreaterThan(0);
    expect(metrics!.ascent).toBeGreaterThan(0);
    expect(metrics!.descent).toBeLessThan(0);
  });

  it('should return undefined for unknown fonts', () => {
    const metrics = getStandardFontMetrics('FancyFont');
    expect(metrics).toBeUndefined();
  });
});
