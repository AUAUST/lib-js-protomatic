import { isString } from "@auaust/toolkit";

export function textOf(value: unknown): string {
  return isString(value) ? value : "";
}
