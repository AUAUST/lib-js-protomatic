import { gap } from "#page/interface/menus/constants";
import { placeNested } from "#page/interface/menus/utils/placeNested.ts";
import { placeRow } from "#page/interface/menus/utils/placeRow.ts";
import { readView } from "#page/interface/placing";
import type { MenuLevel, MenuPlace } from "#page/interface/menus/types";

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

  box.style.maxHeight = `${readView().height - 2 * gap}px`;

  const opener = levels[depth - 1]?.opened;

  const place = opener
    ? placeNested(box, opener.item, depth === 1)
    : row && placeRow(box, box.firstElementChild, row);

  if (!place) {
    return;
  }

  box.style.left = `${place.x}px`;
  box.style.top = `${place.y}px`;
}
