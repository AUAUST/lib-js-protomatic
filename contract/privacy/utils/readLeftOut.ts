import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { filter } from "@auaust/toolkit/array";

import type { LeftOut } from "#privacy/types";

function namesOf(value: unknown): readonly string[] {
  return isArray(value) ? filter(value, isString) : [];
}

/**
 * Reads what something was saved without, nothing where it does not tell.
 */
export function readLeftOut(value: unknown): LeftOut {
  const { elements, parameters } = isPlainObject(value) ? value : {};

  return { elements: namesOf(elements), parameters: namesOf(parameters) };
}
