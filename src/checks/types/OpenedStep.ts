import type { Step } from "#steps";

export interface OpenedStep {
  step: Step;
  /**
   * How each comment left on it describes its element, by id.
   */
  elements: Readonly<Record<string, unknown>>;
}
