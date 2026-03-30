import { describe, it, expect } from 'vitest';
import { parseColor } from '../src/utils/color.js';

describe('Color Parsing', () => {
  it('should parse hex colors', () => {
    const c = parseColor('#ff0000');
    expect(c.r).toBeCloseTo(1, 2);
    expect(c.g).toBeCloseTo(0, 2);
    expect(c.b).toBeCloseTo(0, 2);
  });

  it('should parse short hex colors', () => {
    const c = parseColor('#f00');
    expect(c.r).toBeCloseTo(1, 2);
    expect(c.g).toBeCloseTo(0, 2);
    expect(c.b).toBeCloseTo(0, 2);
  });

  it('should parse rgb() colors', () => {
    const c = parseColor('rgb(0, 128, 255)');
    expect(c.r).toBeCloseTo(0, 2);
    expect(c.g).toBeCloseTo(0.502, 2);
    expect(c.b).toBeCloseTo(1, 2);
  });

  it('should parse named colors', () => {
    const c = parseColor('red');
    expect(c.r).toBeCloseTo(1, 2);
    expect(c.g).toBeCloseTo(0, 2);
    expect(c.b).toBeCloseTo(0, 2);
  });

  it('should default unknown colors to black', () => {
    const c = parseColor('notacolor');
    expect(c.r).toBe(0);
    expect(c.g).toBe(0);
    expect(c.b).toBe(0);
  });
});
