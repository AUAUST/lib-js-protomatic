import { isNotString } from "@auaust/toolkit";

import { comparePage } from "#driving/steps";
import type { PageMeasure } from "#exchange";
import type { MeasuredStep } from "#reporting/checks/types";

/**
 * The page a step reopens on, `null` when it is its own.
 */
export function otherPageOf({
  step,
  measure,
}: MeasuredStep): PageMeasure | null {
  return isNotString(measure) && comparePage(step.address, measure) === "other"
    ? measure
    : null;
}
