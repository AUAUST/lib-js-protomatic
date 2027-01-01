import type { Direction } from "#page/reading/elements";

/**
 * The element selected while picking, outlined, by the pointer or step by step.
 */
export interface Selection {
  /**
   * Shows on each element selected, until cleared, the words to place on it.
   */
  hold(words: string): void;
  /**
   * The element selected, `null` when none is.
   */
  selected(): Element | null;
  /**
   * The deepest element under the pointer, another one selected in its place
   * holding until it changes.
   */
  pointed(): Element | null;
  /**
   * Where a mouse or a pen last was.
   */
  pointer(): MouseEvent | null;
  /**
   * Selects what is under a point, unless it was already.
   */
  point(at: MouseEvent): void;
  /**
   * Selects what a finger tapped, and tells whether it already was: the element
   * selected itself, or the one it was widened from.
   */
  tap(at: MouseEvent): boolean;
  /**
   * Holds what the keys selected before the pointer first told where it rests.
   */
  rest(at: MouseEvent): void;
  /**
   * Points where a mouse or a pen moved.
   */
  follow(pointer: MouseEvent): void;
  /**
   * Points at what a scroll brought under a pointer that did not move.
   */
  followScroll(): void;
  /**
   * Selects the element beside the one selected, one just left inward first.
   */
  step(direction: Direction): void;
  /**
   * Whether a step leads somewhere, never while nothing is selected.
   */
  canMove(direction: Direction): boolean;
  /**
   * Steps by an arrow, framing what the next ones reach, then brings the
   * element in view.
   */
  move(direction: Direction): void;
  /**
   * Selects nothing and hides the outline.
   */
  clear(): void;
}
