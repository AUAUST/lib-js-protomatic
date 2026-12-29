import type { Step } from "#driving/steps";
import type { PageMeasure } from "#exchange";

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
