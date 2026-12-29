import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { KeptPage } from "#exchange/types";

function areTexts(value: unknown): boolean {
  return isPlainObject(value) && every(values(value), isString);
}

function areNames(value: unknown): boolean {
  return value === undefined || (isArray(value) && every(value, isString));
}

export function isKeptPage(value: unknown): value is KeptPage {
  return (
    isPlainObject(value) &&
    areTexts(value.session) &&
    areTexts(value.local) &&
    areNames(value.loaded) &&
    areNames(value.leftOut)
  );
}
