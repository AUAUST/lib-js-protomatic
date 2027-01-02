import type { Step } from "#driving/steps/types/Step.ts";

/**
 * A step, with the call its session restores its state by, as text.
 */
export interface SessionStep extends Step {
  restore: string;
}
