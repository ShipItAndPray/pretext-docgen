import { describe, it, expect } from 'vitest';
import { convertUnits, toPt } from '../src/utils/units.js';

describe('Unit Conversion', () => {
  it('should convert inches to points', () => {
    expect(convertUnits(1, 'in', 'pt')).toBe(72);
  });

  it('should convert points to inches', () => {
    expect(convertUnits(72, 'pt', 'in')).toBe(1);
  });

  it('should convert cm to points', () => {
    expect(convertUnits(2.54, 'cm', 'pt')).toBeCloseTo(72, 1);
  });

  it('should convert mm to points', () => {
    expect(convertUnits(25.4, 'mm', 'pt')).toBeCloseTo(72, 1);
  });

  it('should convert px to points', () => {
    expect(convertUnits(96, 'px', 'pt')).toBeCloseTo(72, 1);
  });

  it('toPt shorthand should work', () => {
    expect(toPt(1, 'in')).toBe(72);
    expect(toPt(1, 'pt')).toBe(1);
  });
});
