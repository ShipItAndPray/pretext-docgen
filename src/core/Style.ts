/**
 * Style system with cascading and inheritance via a style stack.
 */

export interface StyleConfig {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  color?: string;
  backgroundColor?: string;
  lineHeight?: number;
  letterSpacing?: number;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  borderWidth?: number;
  borderColor?: string;
  borderRadius?: number;
}

export const DEFAULT_STYLE: Required<
  Pick<StyleConfig, 'fontFamily' | 'fontSize' | 'fontWeight' | 'fontStyle' | 'color' | 'lineHeight' | 'textAlign'>
> = {
  fontFamily: 'Helvetica',
  fontSize: 12,
  fontWeight: 'normal',
  fontStyle: 'normal',
  color: '#000000',
  lineHeight: 1.2,
  textAlign: 'left',
};

/**
 * Merge two style configs. Later values override earlier values.
 */
export function mergeStyles(base: Partial<StyleConfig>, override: Partial<StyleConfig>): Partial<StyleConfig> {
  const result: Partial<StyleConfig> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (value !== undefined) {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  return result;
}

/**
 * Resolve a partial style against defaults, producing all required text-rendering fields.
 */
export function resolveStyle(style: Partial<StyleConfig>): StyleConfig & typeof DEFAULT_STYLE {
  return { ...DEFAULT_STYLE, ...style };
}

/**
 * Style stack for push/pop scoped styling.
 */
export class StyleStack {
  private stack: Partial<StyleConfig>[] = [{}];

  push(style: Partial<StyleConfig>): void {
    this.stack.push(mergeStyles(this.current(), style));
  }

  pop(): void {
    if (this.stack.length > 1) {
      this.stack.pop();
    }
  }

  current(): Partial<StyleConfig> {
    return this.stack[this.stack.length - 1];
  }

  resolve(overrides?: Partial<StyleConfig>): StyleConfig & typeof DEFAULT_STYLE {
    const merged = overrides ? mergeStyles(this.current(), overrides) : this.current();
    return resolveStyle(merged);
  }
}
