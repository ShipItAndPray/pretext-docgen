/**
 * Represents a single page and its render commands.
 * Commands are collected during layout and executed by PdfWriter.
 */

export type RenderCommand =
  | { type: 'text'; text: string; x: number; y: number; fontSize: number; fontName: string; color: string; fontWeight?: string; fontStyle?: string }
  | { type: 'rect'; x: number; y: number; width: number; height: number; color?: string; borderColor?: string; borderWidth?: number }
  | { type: 'line'; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { type: 'image'; data: Uint8Array; x: number; y: number; width: number; height: number };

export class Page {
  readonly width: number;
  readonly height: number;
  readonly commands: RenderCommand[] = [];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  addText(text: string, x: number, y: number, fontSize: number, fontName: string, color: string, fontWeight?: string, fontStyle?: string): void {
    this.commands.push({ type: 'text', text, x, y, fontSize, fontName, color, fontWeight, fontStyle });
  }

  addRect(x: number, y: number, width: number, height: number, color?: string, borderColor?: string, borderWidth?: number): void {
    this.commands.push({ type: 'rect', x, y, width, height, color, borderColor, borderWidth });
  }

  addLine(x1: number, y1: number, x2: number, y2: number, color: string, width: number): void {
    this.commands.push({ type: 'line', x1, y1, x2, y2, color, width });
  }

  addImage(data: Uint8Array, x: number, y: number, width: number, height: number): void {
    this.commands.push({ type: 'image', data, x, y, width, height });
  }
}
