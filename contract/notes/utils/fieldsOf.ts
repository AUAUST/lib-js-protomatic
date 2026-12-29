import { isPlainObject } from "@auaust/toolkit";

export function fieldsOf(value: unknown): Readonly<Record<string, unknown>> {
  return isPlainObject(value) ? value : {};
}
