import type { Page } from "playwright-core";

import { readLasting } from "#driver";
import { leaveOutParameters } from "#privacy";
import { restoreStep } from "#steps/sessions/restoreStep.ts";
import type { Reached } from "#exchange";
import type { SessionStep } from "#steps/types";

/**
 * How long a page may go on loading before it is read, one asking its server
 * without end never being done.
 */
const patience = 2000;

/**
 * Puts the session of `held` on a step, and tells the page it leads to once its
 * scripts had time to leave for another.
 */
export async function reopenStep(
  step: SessionStep,
  held: Page,
): Promise<Reached | undefined> {
  const context = held.context();

  await restoreStep(step, held);

  const [page] = context.pages();

  await page
    ?.waitForLoadState("networkidle", { timeout: patience })
    .catch(() => null);

  const reached = (
    page &&
    (await readLasting(page, (shown) => {
      return shown.evaluate<Reached>(step.read);
    }))
  );

  return leaveOutParameters(reached, step.privacy.parameters);
}
