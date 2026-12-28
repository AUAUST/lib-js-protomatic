import { isPlainObject, isString } from "@auaust/toolkit";

import type { Reached } from "#steps/types";

export function isReached(value: unknown): value is Reached {
  return (
    isPlainObject(value) &&
    isString(value.loadedFrom) &&
    isString(value.address) &&
    isString(value.title)
  );
}
