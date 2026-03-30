/**
 * Unit conversion utilities for PDF coordinates.
 * PDF uses points (1pt = 1/72 inch) as the base unit.
 */

const PT_PER_INCH = 72;
const PT_PER_CM = 72 / 2.54;
const PT_PER_MM = 72 / 25.4;
const PT_PER_PX = 72 / 96; // CSS px at 96 DPI

type Unit = 'in' | 'cm' | 'mm' | 'pt' | 'px';

const toPoints: Record<Unit, number> = {
  pt: 1,
  in: PT_PER_INCH,
  cm: PT_PER_CM,
  mm: PT_PER_MM,
  px: PT_PER_PX,
};

export function convertUnits(value: number, from: Unit, to: Unit): number {
  const pts = value * toPoints[from];
  return pts / toPoints[to];
}

/** Shorthand: convert to points */
export function toPt(value: number, unit: Unit): number {
  return value * toPoints[unit];
}
