import type { Page } from "playwright-core";

import { readReached } from "../../browser/measures/index.ts";
import { readLasting } from "../../src/driver/operations/readLasting.ts";
import { leaveOutParameters } from "../../contract/privacy/utils/leaveOutParameters.ts";
import type { Reached } from "../../contract/exchange/index.ts";
import type { Step } from "../../src/steps/types/Step.ts";
import restoreStep from "./restoreStep.ts";

/**
 * How long a page may go on loading before it is read, one asking its server
 * without end never being done.
 */
const patience = 2000;

/**
 * Puts the session of `held` on a step, and tells the page it leads to once its
 * scripts had time to leave for another.
 */
export default async function reopenStep(
  step: Step,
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
      return shown.evaluate(readReached, step.privacy.elements);
    }))
  );

  return leaveOutParameters(reached, step.privacy.parameters);
}
