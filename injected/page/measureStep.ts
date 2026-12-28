import {
  type ElementRecord,
  findElement,
} from "../../browser/elements/index.ts";
import { createPageMeasurer } from "../../browser/measures/index.ts";
import { measurerKey } from "../../src/checks/constants.ts";
import type { PageMeasure } from "../../src/checks/types/PageMeasure.ts";

let records: Readonly<Record<string, ElementRecord>> = {};

const { measure } = createPageMeasurer({
  elementOf: (id) => (records[id] ? findElement(records[id]) : null),
  recordOf: (id) => records[id] ?? null,
});

/**
 * Measures the elements `commented` describes, by the id of their comment.
 */
function measureStep(
  commented: Readonly<Record<string, ElementRecord>>,
): Promise<PageMeasure> {
  records = commented;

  const comments = Object.keys(commented);

  return measure({ comments, expected: comments });
}

Object.assign(globalThis, { [measurerKey]: measureStep });
