import type { EditError } from "#reporting/checks/types/EditError.ts";

export interface StepError extends EditError {
  /**
   * A comment of the step it was met on, when `check` opened that step.
   */
  comment?: string | undefined;
}
