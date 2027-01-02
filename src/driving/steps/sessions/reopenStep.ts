import type { Page } from "playwright-core";

import { mapValues } from "@auaust/toolkit/object";

import { readLasting } from "#driving/driver";
import { restoreStep } from "#driving/steps/sessions/restoreStep.ts";
import { leaveOutParameters } from "#privacy";
import type { SeenPage, SoughtStep } from "#driving/steps/types";
import type { PageMeasure } from "#exchange";

/**
 * How long a page may go on loading before it is read, one asking its server
 * without end never being done.
 */
const patience = 2000;

/**
 * Puts the session of `held` on a step, and tells the page it leads to once its
 * scripts had time to leave for another, nothing of what its elements hold.
 */
export async function reopenStep(
  step: SoughtStep,
  held: Page,
): Promise<SeenPage | undefined> {
  const context = held.context();

  await restoreStep(step, held);

  const [page] = context.pages();

  await page
    ?.waitForLoadState("networkidle", { timeout: patience })
    .catch(() => null);

  const measure = (
    page &&
    (await readLasting(page, (shown) => {
      return shown.evaluate<PageMeasure>(step.measure);
    }))
  );

  if (!measure) {
    return;
  }

  const { loadedFrom, address, title, elements } = measure;

  return leaveOutParameters(
    {
      loadedFrom,
      address,
      title,
      elements: mapValues(elements, (element) => {
        return element && { isByPlace: element.isByPlace };
      }),
    },
    step.privacy.parameters,
  );
}
