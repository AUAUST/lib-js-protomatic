import type { PassingRule } from "#exchange/types/PassingRule.ts";

export interface MeasuredPart {
  label: string;
  /**
   * Its computed styles, for a part only those its element has otherwise, empty
   * where it alone has one.
   */
  styles: Readonly<Record<string, string>>;
  passing: readonly PassingRule[];
  /**
   * Whether the browser draws its own focus ring on it.
   */
  isFocused: boolean;
}
