import { isNumber, isPlainObject, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

import type { PageError } from "#exchange/types";

export function isPageError(value: unknown): value is PageError {
  return (
    isPlainObject(value) &&
    every([value.message, value.address], isString) &&
    every([value.line, value.column], isNumber)
  );
}
