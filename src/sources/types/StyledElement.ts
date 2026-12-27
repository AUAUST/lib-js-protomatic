import type { Box } from "#sources/types/Box.ts";
import type { MatchedRule } from "#sources/types/MatchedRule.ts";

export interface StyledElement {
  /**
   * Its tag, id and classes, as a selector.
   */
  label: string;
  box: Box;
  /**
   * Its `style` attribute.
   */
  style: string | null;
  rules: readonly MatchedRule[];
}
