import { isArray, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

export function areTexts(value: unknown): value is readonly string[] {
  return isArray(value) && every(value, isString);
}
