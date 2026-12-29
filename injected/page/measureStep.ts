import {
  type ElementRecord,
  findElement,
} from "../../browser/elements/index.ts";
import { createPageMeasurer } from "../../browser/measures/index.ts";
import { keepPrivate, leaveOutPrivate } from "../../browser/privacy/index.ts";
import { measurerKey } from "../../src/checks/constants.ts";
import type { Privacy } from "../../src/privacy/types/Privacy.ts";
import type { PageMeasure } from "../../src/checks/types/PageMeasure.ts";

type Commented = Readonly<Record<string, ElementRecord | null>>;

let records: Commented = {};

const { measure } = createPageMeasurer({
  elementOf: (id) => (records[id] ? findElement(records[id]) : null),
  recordOf: (id) => records[id] ?? null,
});

/**
 * Measures the elements `commented` describes, by the id of their comment, `null`
 * for one on the whole page.
 */
async function measureStep(
  commented: Commented,
  privacy: Privacy,
): Promise<PageMeasure> {
  keepPrivate(privacy);

  records = commented;

  const comments = Object.keys(commented);

  const measured = await measure({
    comments,
    expected: comments.filter((id) => commented[id]),
  });

  return leaveOutPrivate(measured);
}

Object.assign(globalThis, { [measurerKey]: measureStep });
