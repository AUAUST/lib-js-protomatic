import { flatMap } from "@auaust/toolkit/array";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import type { EditError } from "#reporting/checks/types";

/**
 * Each error once, several pages having met it, those left out dropped.
 */
export function distinctErrors(
  errors: readonly (EditError | null)[],
): readonly EditError[] {
  const told = new Set<string>();

  return flatMap(errors, (error) => {
    return error !== null && addIfAbsent(told, JSON.stringify(error))
      ? error
      : [];
  });
}
