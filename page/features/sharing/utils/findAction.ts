import { find } from "@auaust/toolkit/array";

import type { BarAction } from "#page/features/bar";

/**
 * The action the ids lead to, `null` when it is no longer offered.
 */
export function findAction(
  actions: readonly BarAction[],
  [id, ...inside]: readonly string[],
): BarAction | null {
  const action = find(actions, (offered) => offered.id === id) ?? null;

  return inside.length === 0
    ? action
    : findAction(action?.actions?.() ?? [], inside);
}
