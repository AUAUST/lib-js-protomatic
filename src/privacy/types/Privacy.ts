/**
 * What a project never lets out of its pages.
 */
export interface Privacy {
  /**
   * Keys of `sessionStorage` and `localStorage`.
   */
  storage: readonly string[];
  /**
   * Selectors of the elements whose text is never read.
   */
  elements: readonly string[];
  /**
   * Names of address parameters.
   */
  parameters: readonly string[];
}
