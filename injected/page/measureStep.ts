import {
  type ElementRecord,
  findElement,
} from "../../browser/elements/index.ts";
import { createPageMeasurer } from "../../browser/measures/index.ts";
import { measurerKey } from "../../src/checks/constants.ts";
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
function measureStep(commented: Commented): Promise<PageMeasure> {
  records = commented;

  const comments = Object.keys(commented);

  return measure({
    comments,
    expected: comments.filter((id) => commented[id]),
  });
}

Object.assign(globalThis, { [measurerKey]: measureStep });
