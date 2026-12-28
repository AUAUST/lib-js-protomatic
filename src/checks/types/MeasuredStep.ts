import type { PageMeasure } from "#checks/types/PageMeasure.ts";
import type { Step } from "#steps";

/**
 * A step opened to be checked, with the comments left on it.
 */
export interface MeasuredStep {
  comments: readonly string[];
  step: Step;
  /**
   * Why it was not measured, when it was not.
   */
  measure: PageMeasure | string;
}
