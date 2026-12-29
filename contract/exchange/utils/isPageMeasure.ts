import { isArray, isNumber, isPlainObject, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

import { isPageError } from "#exchange/utils/isPageError.ts";
import type { PageMeasure } from "#exchange/types";

export function isPageMeasure(value: unknown): value is PageMeasure {
  return (
    isPlainObject(value) &&
    isString(value.loadedFrom) &&
    isString(value.address) &&
    isString(value.title) &&
    isPlainObject(value.window) &&
    isNumber(value.window.width) &&
    isNumber(value.window.height) &&
    isPlainObject(value.elements) &&
    isArray(value.boxes) &&
    isArray(value.shifting) &&
    every(value.shifting, isString) &&
    isArray(value.errors) &&
    every(value.errors, isPageError)
  );
}
