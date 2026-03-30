/**
 * Color parsing — hex, rgb(), named colors to { r, g, b } in 0-1 range for pdf-lib.
 */

export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

const NAMED_COLORS: Record<string, string> = {
  black: '#000000',
  white: '#ffffff',
  red: '#ff0000',
  green: '#008000',
  blue: '#0000ff',
  gray: '#808080',
  grey: '#808080',
  silver: '#c0c0c0',
  navy: '#000080',
  teal: '#008080',
  orange: '#ffa500',
  yellow: '#ffff00',
  purple: '#800080',
  maroon: '#800000',
  transparent: '#000000',
};

export function parseColor(color: string): RGBColor {
  const c = color.trim().toLowerCase();

  // Named color
  if (NAMED_COLORS[c]) {
    return parseHex(NAMED_COLORS[c]);
  }

  // Hex
  if (c.startsWith('#')) {
    return parseHex(c);
  }

  // rgb(r, g, b)
  const rgbMatch = c.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/);
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1], 10) / 255,
      g: parseInt(rgbMatch[2], 10) / 255,
      b: parseInt(rgbMatch[3], 10) / 255,
    };
  }

  // Default to black
  return { r: 0, g: 0, b: 0 };
}

function parseHex(hex: string): RGBColor {
  let h = hex.replace('#', '');
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  };
}
