import { measureTextWidth, resolveStandardFont } from '../fonts/standardFonts.js';
import { measureTextHeight } from './TextBlock.js';
import type { StyleConfig } from '../core/Style.js';
import { resolveStyle, mergeStyles } from '../core/Style.js';

export interface TableCell {
  text?: string;
  colSpan?: number;
  rowSpan?: number;
  style?: Partial<StyleConfig>;
}

export type TableRow = TableCell[];

export interface TableStyle {
  headerStyle?: Partial<StyleConfig>;
  rowStyle?: Partial<StyleConfig>;
  alternateRowStyle?: Partial<StyleConfig>;
  borderWidth?: number;
  borderColor?: string;
  cellPadding?: number;
}

export interface TableConfig {
  headers?: TableRow;
  rows: TableRow[];
  columnWidths?: (number | 'auto' | '*')[];
  style?: TableStyle;
  repeatHeaderOnNewPage?: boolean;
  borderCollapse?: boolean;
}

export interface LayoutCell {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  style: Partial<StyleConfig>;
}

export interface LayoutTableRow {
  cells: LayoutCell[];
  height: number;
  y: number;
  isHeader: boolean;
}

export interface TableLayoutResult {
  rows: LayoutTableRow[];
  totalHeight: number;
  columnWidths: number[];
}

/**
 * Calculate resolved column widths for a table.
 */
export function resolveColumnWidths(
  config: TableConfig,
  availableWidth: number,
  baseStyle: Partial<StyleConfig>,
): number[] {
  const colCount = config.headers?.length ?? config.rows[0]?.length ?? 0;
  const specs = config.columnWidths ?? Array(colCount).fill('*');
  const padding = config.style?.cellPadding ?? 4;

  let fixedTotal = 0;
  let flexCount = 0;
  const resolved: number[] = new Array(colCount).fill(0);

  for (let i = 0; i < colCount; i++) {
    const spec = specs[i] ?? '*';
    if (typeof spec === 'number') {
      resolved[i] = spec;
      fixedTotal += spec;
    } else if (spec === 'auto') {
      // Measure widest content in column
      let maxWidth = 0;
      const allRows = config.headers ? [config.headers, ...config.rows] : config.rows;
      for (const row of allRows) {
        const cell = row[i];
        if (cell?.text) {
          const fontName = resolveStandardFont(
            baseStyle.fontFamily ?? 'Helvetica',
            cell.style?.fontWeight ?? baseStyle.fontWeight,
            cell.style?.fontStyle ?? baseStyle.fontStyle,
          );
          const fontSize = cell.style?.fontSize ?? baseStyle.fontSize ?? 12;
          const w = measureTextWidth(cell.text, fontName, fontSize) + padding * 2;
          if (w > maxWidth) maxWidth = w;
        }
      }
      resolved[i] = Math.min(maxWidth, availableWidth * 0.5); // cap at 50% of available
      fixedTotal += resolved[i];
    } else {
      flexCount++;
    }
  }

  // Distribute remaining width to flex columns
  const remaining = Math.max(0, availableWidth - fixedTotal);
  const flexWidth = flexCount > 0 ? remaining / flexCount : 0;
  for (let i = 0; i < colCount; i++) {
    const spec = specs[i] ?? '*';
    if (spec === '*') {
      resolved[i] = flexWidth;
    }
  }

  return resolved;
}

/**
 * Layout a full table, returning positioned rows and cells.
 */
export function layoutTable(
  config: TableConfig,
  startX: number,
  startY: number,
  availableWidth: number,
  baseStyle: Partial<StyleConfig>,
): TableLayoutResult {
  const columnWidths = resolveColumnWidths(config, availableWidth, baseStyle);
  const padding = config.style?.cellPadding ?? 4;
  const borderWidth = config.style?.borderWidth ?? 0.5;

  const layoutRows: LayoutTableRow[] = [];
  let currentY = startY;

  function layoutRow(row: TableRow, isHeader: boolean, rowIndex: number): LayoutTableRow {
    const rowStyle = isHeader
      ? config.style?.headerStyle ?? {}
      : rowIndex % 2 === 1
        ? config.style?.alternateRowStyle ?? config.style?.rowStyle ?? {}
        : config.style?.rowStyle ?? {};

    // Calculate row height (tallest cell)
    let maxCellHeight = 0;
    const cellLayouts: LayoutCell[] = [];
    let cellX = startX;

    for (let ci = 0; ci < row.length; ci++) {
      const cell = row[ci];
      const colSpan = cell.colSpan ?? 1;
      let cellWidth = 0;
      for (let s = 0; s < colSpan && ci + s < columnWidths.length; s++) {
        cellWidth += columnWidths[ci + s];
      }

      const cellStyle = mergeStyles(mergeStyles(baseStyle, rowStyle), cell.style ?? {});
      const textWidth = cellWidth - padding * 2;
      const textHeight = cell.text
        ? measureTextHeight(cell.text, textWidth, cellStyle)
        : 0;
      const cellHeight = textHeight + padding * 2;
      if (cellHeight > maxCellHeight) maxCellHeight = cellHeight;

      cellLayouts.push({
        text: cell.text ?? '',
        x: cellX,
        y: currentY,
        width: cellWidth,
        height: 0, // will be set after row height is known
        style: cellStyle,
      });

      cellX += cellWidth;
    }

    // Set all cells to row height
    for (const c of cellLayouts) {
      c.height = maxCellHeight;
    }

    const result: LayoutTableRow = {
      cells: cellLayouts,
      height: maxCellHeight,
      y: currentY,
      isHeader,
    };

    currentY += maxCellHeight;
    return result;
  }

  // Layout header
  if (config.headers) {
    layoutRows.push(layoutRow(config.headers, true, 0));
  }

  // Layout data rows
  for (let ri = 0; ri < config.rows.length; ri++) {
    layoutRows.push(layoutRow(config.rows[ri], false, ri));
  }

  return {
    rows: layoutRows,
    totalHeight: currentY - startY,
    columnWidths,
  };
}
