import type { Step } from "#driving/steps/types/Step.ts";

/**
 * A step, with the calls its session makes in the page, as text.
 */
export interface SessionStep extends Step {
  restore: string;
  read: string;
}
