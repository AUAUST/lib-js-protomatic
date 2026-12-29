import type { PageError } from "#exchange";

/**
 * What went wrong in the page since it loaded or was last updated.
 */
export interface PageErrors {
  /**
   * In the order they came.
   */
  all(): readonly PageError[];
}
