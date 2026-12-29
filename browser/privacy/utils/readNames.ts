import { isArray, isString } from "@auaust/toolkit";

/**
 * Reads what a page names as private in the attribute `name`, as a JSON list.
 *
 * @throws {Error} When it is no such list, so nothing is kept by mistake.
 */
export function readNames(
  name: string,
  attribute: string | undefined,
): readonly string[] {
  const named: unknown = JSON.parse(attribute ?? "[]");

  if (!isArray(named) || !named.every(isString)) {
    throw new Error(`protomatic: ${name} must be a JSON list of names`);
  }

  return named;
}
