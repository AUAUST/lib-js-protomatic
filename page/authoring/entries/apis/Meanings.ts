import type { Tag } from "#notes";

/**
 * The choice of what one text means, one level of names at a time.
 */
export interface Meanings {
  /**
   * The names and the way back to wider ones.
   */
  element: HTMLElement;
  /**
   * The one chosen, Confident until another is.
   */
  tag(): Tag;
  /**
   * Shows a meaning as chosen, among those beside it.
   */
  show(tag: Tag): void;
}
