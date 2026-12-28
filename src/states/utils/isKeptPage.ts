import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { KeptPage } from "#states/types";

function areTexts(value: unknown): boolean {
  return isPlainObject(value) && every(values(value), isString);
}

export function isKeptPage(value: unknown): value is KeptPage {
  return (
    isPlainObject(value) &&
    areTexts(value.session) &&
    areTexts(value.local) &&
    (value.loaded === undefined ||
      (isArray(value.loaded) && every(value.loaded, isString)))
  );
}
