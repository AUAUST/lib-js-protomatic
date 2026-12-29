import { filter, map } from "@auaust/toolkit/array";

import type { DrawnEntry, MenuLevel } from "#page/interface/menus/types";

/**
 * The buttons of a menu its author may press, in order.
 */
export function enabledIn({
  drawn,
}: MenuLevel): readonly DrawnEntry["button"][] {
  return map(
    filter([...drawn.values()], ({ entry }) => !entry.isDisabled),
    ({ button }) => button,
  );
}
