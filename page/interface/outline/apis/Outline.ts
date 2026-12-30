/**
 * The outline drawn around one element at a time.
 */
export interface Outline {
  /**
   * Follows `element` until the next call, `null` hiding it, with the first of
   * the words about to be placed on it, if any.
   */
  show(element: Element | null, words?: string): void;
  /**
   * Tells for a moment that the words were placed on `element`.
   */
  confirm(element: Element | null, words: string): void;
}
