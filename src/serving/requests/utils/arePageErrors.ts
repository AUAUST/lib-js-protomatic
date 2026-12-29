import { isArray } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

import { isPageError, type PageError } from "#exchange";

export function arePageErrors(value: unknown): value is readonly PageError[] {
  return isArray(value) && every(value, isPageError);
}
