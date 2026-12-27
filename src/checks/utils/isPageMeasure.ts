import { isNumber, isPlainObject, isString } from "@auaust/toolkit";

import type { PageMeasure } from "#checks/types";

export function isPageMeasure(value: unknown): value is PageMeasure {
  return (
    isPlainObject(value) &&
    isString(value.address) &&
    isPlainObject(value.window) &&
    isNumber(value.window.width) &&
    isPlainObject(value.elements) &&
    Array.isArray(value.boxes) &&
    Array.isArray(value.shifting) &&
    Array.isArray(value.errors)
  );
}
