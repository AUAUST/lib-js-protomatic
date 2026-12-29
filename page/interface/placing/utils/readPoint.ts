import { isNumber, isPlainObject } from "@auaust/toolkit";

import type { Point } from "#page/interface/placing/types";

export function readPoint(text: string | null): Point | null {
  const value: unknown = JSON.parse(text ?? "null");

  return isPlainObject(value) && isNumber(value.x) && isNumber(value.y)
    ? { x: value.x, y: value.y }
    : null;
}
