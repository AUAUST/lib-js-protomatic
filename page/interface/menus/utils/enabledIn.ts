import { filter, map } from "@auaust/toolkit/array";

import type { MenuLevel } from "#page/interface/menus/types";

/**
 * The buttons of a menu its author may press, in order.
 */
export function enabledIn({ drawn }: MenuLevel): readonly HTMLButtonElement[] {
  return filter(
    map([...drawn.values()], ({ button }) => {
      return button;
    }),
    ({ disabled }) => {
      return !disabled;
    },
  );
}
