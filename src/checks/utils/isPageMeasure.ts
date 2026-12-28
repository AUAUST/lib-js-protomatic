import { isArray, isNumber, isPlainObject } from "@auaust/toolkit";

import { isReached } from "#steps";
import type { PageMeasure } from "#checks/types";

export function isPageMeasure(value: unknown): value is PageMeasure {
  return (
    isPlainObject(value) &&
    isReached(value) &&
    isPlainObject(value.window) &&
    isNumber(value.window.width) &&
    isPlainObject(value.elements) &&
    isArray(value.boxes) &&
    isArray(value.shifting) &&
    isArray(value.errors)
  );
}
