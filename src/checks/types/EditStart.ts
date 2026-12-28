import type { PageMeasure } from "#checks/types/PageMeasure.ts";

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
   * What the page showed then, `null` when none was open.
   */
  before: PageMeasure | null;
}
