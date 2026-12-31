import { isPlainObject, isString } from "@auaust/toolkit";

import type { Removal } from "#notes/types";

export function isRemoval(value: unknown): value is Removal {
  return isPlainObject(value) && isString(value.changed);
}
