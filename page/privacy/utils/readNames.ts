import { isArray, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

/**
 * Reads what a page names as private in the attribute `name`, as a JSON list.
 *
 * @throws {Error} When it is no such list, so nothing is kept by mistake.
 */
export function readNames(name: string, attribute = "[]"): readonly string[] {
  const named: unknown = JSON.parse(attribute);

  if (!isArray(named) || !every(named, isString)) {
    throw new Error(`protomatic: ${name} must be a JSON list of names`);
  }

  return named;
}
