import { isArray, isNumber, isPlainObject, isString } from "@auaust/toolkit";

import type { PageMeasure } from "#checks/types";

export function isPageMeasure(value: unknown): value is PageMeasure {
  return (
    isPlainObject(value) &&
    isString(value.address) &&
    isPlainObject(value.window) &&
    isNumber(value.window.width) &&
    isPlainObject(value.elements) &&
    isArray(value.boxes) &&
    isArray(value.shifting) &&
    isArray(value.errors)
  );
}
