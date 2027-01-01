import { keys } from "@auaust/toolkit/array";

import { putLevel } from "#page/interface/menus/operations/putLevel.ts";
import type { Dock } from "#page/interface/menus/apis";
import type { MenuLevel, MenuPlace } from "#page/interface/menus/types";

/**
 * Puts each open level where it goes, the row aside while it is docked.
 */
export function putLevels(
  levels: readonly MenuLevel[],
  row: MenuPlace | null,
  dock: Dock,
): void {
  const isDocked = dock.put(levels[0] ?? null);

  for (const depth of keys(levels)) {
    if (depth > 0 || !isDocked) {
      putLevel(levels, depth, row);
    }
  }
}
