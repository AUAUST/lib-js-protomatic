import { isArray, isString } from "@auaust/toolkit";

/**
 * Reads the storage keys a page names as private, as a JSON list.
 *
 * @throws {Error} When it is no such list, so none is kept by mistake.
 */
export function readPrivateStorage(
  attribute: string | undefined,
): readonly string[] {
  const named: unknown = JSON.parse(attribute ?? "[]");

  if (!isArray(named) || !named.every(isString)) {
    throw new Error(
      "protomatic: data-private-storage must be a JSON list of storage keys",
    );
  }

  return named;
}
