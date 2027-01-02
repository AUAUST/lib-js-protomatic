import { composeCall } from "#foundation/injections";
import type { SessionStep, Step } from "#driving/steps/types";

/**
 * Adds to a step the call its session makes in the page, as text: that code is
 * the page's, which the session cannot import.
 */
export async function composeStep(step: Step): Promise<SessionStep> {
  const restore = await composeCall(
    "restoreState",
    step.state ?? {
      session: {},
      local: {},
    },
  );

  return {
    ...step,
    restore: `${restore}()`,
  };
}
