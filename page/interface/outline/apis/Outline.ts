/**
 * The outline drawn around one element at a time.
 */
export interface Outline {
  /**
   * Follows `element` until the next call, `null` hiding it.
   */
  show(element: Element | null): void;
}
