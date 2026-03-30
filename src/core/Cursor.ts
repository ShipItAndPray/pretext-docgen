/**
 * Cursor tracks the current write position on a page.
 * PDF coordinate system: origin at bottom-left, Y increases upward.
 * We use a top-down model internally and convert when rendering.
 */

export class Cursor {
  /** Current X position (from left edge of page) */
  x: number;
  /** Current Y position (from top edge of content area, increases downward) */
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  /** Advance cursor downward by the given height */
  advance(height: number): void {
    this.y += height;
  }

  /** Reset cursor to new position */
  moveTo(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  clone(): Cursor {
    return new Cursor(this.x, this.y);
  }
}
