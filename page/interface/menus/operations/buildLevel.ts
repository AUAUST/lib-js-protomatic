import { build } from "#page/interface/dom";
import type { MenuLevel, MenuPlace } from "#page/interface/menus/types";

/**
 * Builds the row of a menu, or one nested in it where `row` is `null`.
 */
export function buildLevel(
  row: { place: MenuPlace | null; foot: HTMLElement | null } | null,
  read: MenuLevel["read"],
  isPinned: boolean,
): MenuLevel {
  const box = build("div", {
    className: row ? "menu row" : "menu",
    role: row ? "menubar" : "menu",
    tabIndex: -1,
  });

  const isAtBottom = row?.place && "isAtBottom" in row.place;

  box.classList.toggle("apart", isAtBottom ?? false);

  return {
    box,
    read,
    drawn: new Map(),
    foot: row?.foot ?? null,
    opened: null,
    isPinned,
  };
}
