import type { MeasuredElement, Reached } from "#exchange";

/**
 * The page a step led to, with what tells whether it is the step's own.
 */
export interface SeenPage extends Reached {
  /**
   * By the id of each comment left on the step, `null` when it does not show.
   */
  elements: Readonly<Record<string, Pick<MeasuredElement, "isByPlace"> | null>>;
}
