import type { MenuLevel } from "../types/MenuLevel.ts";
import type { MenuPlace } from "../types/MenuPlace.ts";
import { placeNested, placeRow } from "../utils/placeLevel.ts";

/**
 * Puts one of the open levels where it goes: the row at its place, the others
 * by the entry they hang from.
 */
export function putLevel(
  levels: readonly MenuLevel[],
  depth: number,
  row: MenuPlace | null,
): void {
  const box = levels[depth]?.box;

  if (!box) {
    return;
  }

  const opener = levels[depth - 1]?.opened;

  const place = opener
    ? placeNested(box, opener.item, depth === 1)
    : row && placeRow(box, box.firstElementChild, row);

  if (place) {
    box.style.left = `${place.x}px`;
    box.style.top = `${place.y}px`;
  }
}
