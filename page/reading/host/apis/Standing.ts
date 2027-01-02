/**
 * Where the layer stands in the page.
 */
export interface Standing {
  /**
   * Stays above and usable over what these open, in place of those given before.
   */
  follow(roots: readonly (Document | ShadowRoot)[]): void;
}
