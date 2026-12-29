import { isString } from "@auaust/toolkit";

import { comparePage, writePage } from "#driving/steps";
import { writeLeftOut } from "#records/states";
import type { MeasuredStep } from "#reporting/checks/types";

/**
 * Where a step was opened, and where that led.
 */
export function writePlace({ step, measure }: MeasuredStep): string {
  const without = writeLeftOut(step.leftOut);

  const place = step.state
    ? `On a step opened again, at ${step.address}${without === null ? "" : `, ${without}`}`
    : `At ${step.address} alone, the state of the step not being kept`;

  if (isString(measure)) {
    return place;
  }

  const page = comparePage(step.address, measure);

  if (page === "other") {
    return `${place}, which reopens on another page, ${writePage(measure)}, cookies never being kept: the page its author has open can answer for`;
  }

  return page === "rewritten"
    ? `${place}, which the page then made ${writePage(measure)}`
    : place;
}
