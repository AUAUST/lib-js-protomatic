import type { PageMeasure } from "#exchange";

/**
 * What the edits are compared with for the comments first reported together
 * as they stand.
 */
export interface EditStart {
  /**
   * When the Send that reported them was pressed.
   */
  sent: string;
  comments: readonly string[];
  /**
   * What each page open showed then.
   */
  before: readonly PageMeasure[];
}
