import { flatMap, map } from "@auaust/toolkit/array";

import type { BarAction, BarExtension } from "#page/features/bar";

/**
 * Those of all extensions, told apart whatever ids each gives.
 */
export function listActions(
  extensions: readonly BarExtension[],
): readonly BarAction[] {
  return flatMap(extensions, ({ actions }, index) => {
    return map(actions(), (action) => {
      return { ...action, id: `${index}:${action.id}` };
    });
  });
}
