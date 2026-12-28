import { isPlainObject, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { PageState } from "#states/types";

function areTexts(value: unknown): boolean {
  return isPlainObject(value) && every(values(value), isString);
}

export function isPageState(value: unknown): value is PageState {
  return (
    isPlainObject(value) && areTexts(value.session) && areTexts(value.local)
  );
}
