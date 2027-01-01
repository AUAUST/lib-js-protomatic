import { isString } from "@auaust/toolkit";
import { some } from "@auaust/toolkit/array";

import { comparePage } from "#driving/steps";
import type { CommentedElement, MeasuredStep } from "#reporting/checks/types";

/**
 * Whether the page is the step's own rather than one asking there to sign in:
 * its title tells when every comment is on the whole page.
 */
export function isRecognised(
  { step, measure, comments: ids }: MeasuredStep,
  comments: Readonly<Record<string, CommentedElement>>,
): boolean {
  if (isString(measure) || comparePage(step.address, measure) === "other") {
    return false;
  }

  const isWhole = !some(ids, (id) => !comments[id]?.isWholePage);

  return some(ids, (id) => {
    return isWhole
      ? comments[id]?.title === measure.title
      : measure.elements[id]?.isByPlace === false;
  });
}
