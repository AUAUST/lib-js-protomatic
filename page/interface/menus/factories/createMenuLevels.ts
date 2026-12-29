import { findIndex, indexOf } from "@auaust/toolkit/array";

import { build } from "#page/interface/dom";
import { focusElement } from "#page/interface/menus/operations/focusElement.ts";
import { putLevel } from "#page/interface/menus/operations/putLevel.ts";
import { showLevel } from "#page/interface/menus/operations/showLevel.ts";
import { enabledIn } from "#page/interface/menus/utils/enabledIn.ts";
import type { MenuLevels } from "#page/interface/menus/apis";
import type {
  DrawnEntry,
  MenuLevel,
  MenuLevelsOptions,
  MenuPlace,
} from "#page/interface/menus/types";

function mark(level: MenuLevel, opened: DrawnEntry | null): void {
  level.opened?.button.setAttribute("aria-expanded", "false");
  opened?.button.setAttribute("aria-expanded", "true");
  level.opened = opened;
}

export function createMenuLevels(
  root: ShadowRoot,
  { foot, onAdd, onRemove, onMove, ...events }: MenuLevelsOptions,
): MenuLevels {
  let levels: readonly MenuLevel[] = [];

  let placed: MenuPlace | null = null;

  let before: Element | null = null;

  let opening = 0;

  function focused(): number {
    return findIndex(levels, ({ box }) => box.contains(root.activeElement));
  }

  function keep(): void {
    clearTimeout(opening);
  }

  function closeFrom(depth: number): void {
    keep();

    const closing = levels.slice(depth);

    if (closing.length === 0) {
      return;
    }

    const hadFocus = focused() >= depth;

    onRemove(closing);

    const last = levels[depth - 1];

    levels = levels.slice(0, depth);

    if (hadFocus) {
      focusElement(last ? last.opened?.button : before);
    }

    for (const { box } of closing) {
      box.remove();
    }

    if (last) {
      mark(last, null);
    }

    onMove();
  }

  function add(read: MenuLevel["read"], isPinned: boolean): MenuLevel {
    const depth = levels.length;

    const box = build("div", {
      className: depth === 0 ? "menu row" : "menu",
      role: depth === 0 ? "menubar" : "menu",
      tabIndex: -1,
    });

    const level: MenuLevel = {
      box,
      read,
      drawn: new Map(),
      foot: depth === 0 ? foot() : null,
      opened: null,
      isPinned,
    };

    onAdd(level);
    root.append(box);
    levels = [...levels, level];
    showLevel(level, root, events);
    putLevel(levels, depth, placed);
    onMove();

    return level;
  }

  function openRow(
    read: MenuLevel["read"],
    place: MenuPlace,
    from: Element | null,
  ): MenuLevel {
    placed = place;
    before = from;

    return add(read, true);
  }

  function openNested(level: MenuLevel, drawn: DrawnEntry): MenuLevel | null {
    keep();

    const depth = indexOf(levels, level);

    if (level.opened === drawn) {
      return levels[depth + 1] ?? null;
    }

    closeFrom(depth + 1);

    if (!drawn.entry.entries || drawn.entry.isDisabled) {
      return null;
    }

    mark(level, drawn);

    return add(() => {
      return drawn.entry.entries?.() ?? [];
    }, false);
  }

  function openLater(level: MenuLevel, drawn: DrawnEntry, delay: number): void {
    keep();

    opening = globalThis.setTimeout(() => {
      openNested(level, drawn);
    }, delay);
  }

  function enter(level: MenuLevel, drawn: DrawnEntry): void {
    const nested = openNested(level, drawn);

    if (!nested) {
      return;
    }

    nested.isPinned = true;
    focusElement(enabledIn(nested)[0] ?? nested.box);
  }

  function refresh(): void {
    for (const [depth, level] of levels.entries()) {
      const opener = levels[depth - 1];

      const isGone = (
        opener?.opened &&
        opener.drawn.get(opener.opened.entry.id) !== opener.opened
      );

      if (isGone || (opener && level.read().length === 0)) {
        return void closeFrom(depth);
      }

      showLevel(level, root, events);
      putLevel(levels, depth, placed);
    }
  }

  return {
    list: () => levels,
    focused,
    openRow,
    openNested,
    openLater,
    enter,
    keep,
    closeFrom,
    refresh,
  };
}
