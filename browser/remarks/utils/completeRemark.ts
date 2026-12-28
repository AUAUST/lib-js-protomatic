import { isPlainObject, isString } from "@auaust/toolkit";

import type { Remark } from "../types/Remark.ts";

function isRemark(value: unknown): value is Remark {
  return (
    isPlainObject(value) &&
    isPlainObject(value.layer) &&
    [value.page, value.text, value.written, value.changed].every(isString)
  );
}

export function completeRemark(saved: unknown): Remark | null {
  return isRemark(saved) ? saved : null;
}
