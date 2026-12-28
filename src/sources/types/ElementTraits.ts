import type { ElementNames } from "#sources/types/ElementNames.ts";

/**
 * What code may write of an element.
 */
export interface ElementTraits extends ElementNames {
  texts: readonly string[];
  /**
   * Those holding it, the nearest first.
   */
  around: readonly ElementNames[];
  /**
   * The paths of the files its page loaded, in order, `null` where a version
   * telling none saved it.
   */
  loaded: readonly string[] | null;
}
