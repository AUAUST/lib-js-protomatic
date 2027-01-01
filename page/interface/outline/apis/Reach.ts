/**
 * The frame around the elements that can be stepped to, each outlined faintly.
 */
export interface Reach {
  /**
   * Follows `elements` until the next call, fewer than two hiding it.
   */
  show(elements: readonly Element[]): void;
}
