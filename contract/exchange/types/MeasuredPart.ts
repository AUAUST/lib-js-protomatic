import type { PassingRule } from "#exchange/types/PassingRule.ts";

export interface MeasuredPart {
  label: string;
  /**
   * What it shows, for a part only what its element shows otherwise, empty where
   * the element alone has one.
   */
  styles: Readonly<Record<string, string>>;
  passing: readonly PassingRule[];
  /**
   * Whether the browser draws its own focus ring on it.
   */
  isFocused: boolean;
}
