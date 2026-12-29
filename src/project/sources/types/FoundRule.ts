import type { AuthoredRule } from "#project/sources/types/AuthoredRule.ts";

export interface FoundRule extends AuthoredRule {
  /**
   * Whether the page tells it from others written alike.
   */
  isCertain: boolean;
}
