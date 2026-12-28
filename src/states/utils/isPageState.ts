import { isPlainObject, isString } from "@auaust/toolkit";

import type { PageState } from "#states/types";

function areTexts(value: unknown): boolean {
  return isPlainObject(value) && Object.values(value).every(isString);
}

export function isPageState(value: unknown): value is PageState {
  return (
    isPlainObject(value) && areTexts(value.session) && areTexts(value.local)
  );
}
