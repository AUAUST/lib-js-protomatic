import { filter } from "@auaust/toolkit/array";
import { assign, keys } from "@auaust/toolkit/object";

import { measurerKey } from "#exchange/constants";
import { findElement, type ElementRecord } from "#page/reading/elements";
import { createPageErrors } from "#page/reading/measures/factories/createPageErrors.ts";
import { createPageMeasurer } from "#page/reading/measures/factories/createPageMeasurer.ts";
import { keepPrivate, leaveOutPrivate } from "#page/reading/privacy";
import type { PageMeasure } from "#exchange";
import type { Privacy } from "#privacy";

type Commented = Readonly<Record<string, ElementRecord | null>>;

/**
 * Listens as the script loads, before those of the page.
 */
const errors = createPageErrors();

/**
 * Measures the elements `commented` describes, by the id of their comment, `null`
 * for one on the whole page.
 */
async function measureStep(
  commented: Commented,
  privacy: Privacy,
): Promise<PageMeasure> {
  keepPrivate(privacy);

  const { measure } = createPageMeasurer(
    {
      elementOf: (id) => {
        return commented[id] ? findElement(commented[id]) : null;
      },
      recordOf: (id) => {
        return commented[id] ?? null;
      },
    },
    errors,
  );

  const comments = keys(commented);

  const measured = await measure({
    comments,
    expected: filter(comments, (id) => commented[id]),
  });

  return leaveOutPrivate(measured);
}

assign(globalThis, { [measurerKey]: measureStep });
