import { awaitAll } from "@auaust/toolkit/async";

import { composeCall } from "#foundation/injections";
import type { SessionStep, Step } from "#driving/steps/types";

/**
 * Adds to a step the calls its session makes in the page, as text: that code is
 * the page's, which the session cannot import.
 */
export async function composeStep(step: Step): Promise<SessionStep> {
  const { state, privacy } = step;

  const [restore, read] = await awaitAll([
    composeCall(
      "restoreState",
      state ?? {
        session: {},
        local: {},
      },
    ),
    composeCall("readReached", privacy.elements),
  ]);

  return {
    ...step,
    restore: `${restore}()`,
    read: `${read}()`,
  };
}
