import type { LogLine } from "#page/authoring/entries/types";

/**
 * All that was said of a comment, in order.
 */
export interface Log {
  /**
   * Scrolls by itself, its end staying in view as its height changes.
   */
  element: HTMLElement;
  /**
   * Brings the last line in view when it changed.
   */
  show(lines: readonly LogLine[]): void;
  /**
   * Whether its last line has less room than it takes.
   */
  isCut(): boolean;
}
