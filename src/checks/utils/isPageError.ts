import { isNumber, isPlainObject, isString } from "@auaust/toolkit";

import type { PageError } from "#checks/types";

export function isPageError(value: unknown): value is PageError {
  return (
    isPlainObject(value) &&
    isString(value.message) &&
    isString(value.address) &&
    isNumber(value.line) &&
    isNumber(value.column)
  );
}
