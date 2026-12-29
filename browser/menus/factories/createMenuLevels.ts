import { build } from "../../dom/index.ts";
import type { MenuLevels, MenuLevelsOptions } from "../apis/MenuLevels.ts";
import { focusElement } from "../operations/focusElement.ts";
import { putLevel } from "../operations/putLevel.ts";
import { showLevel } from "../operations/showLevel.ts";
import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";
import type { MenuPlace } from "../types/MenuPlace.ts";
import { enabledIn } from "../utils/enabledIn.ts";

function mark(level: MenuLevel, opened: DrawnEntry | null): void {
  level.opened?.button.setAttribute("aria-expanded", "false");
  opened?.button.setAttribute("aria-expanded", "true");
  level.opened = opened;
}

export function createMenuLevels(
  root: ShadowRoot,
  { onAdd, onRemove, onMove, ...events }: MenuLevelsOptions,
): MenuLevels {
  let levels: readonly MenuLevel[] = [];

  let placed: MenuPlace | null = null;

  let before: Element | null = null;

  let opening = 0;

  function focused(): number {
    return levels.findIndex(({ box }) => box.contains(root.activeElement));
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

    const depth = levels.indexOf(level);

    if (level.opened === drawn) {
      return levels[depth + 1] ?? null;
    }

    closeFrom(depth + 1);

    if (!drawn.entry.entries || drawn.button.disabled) {
      return null;
    }

    mark(level, drawn);

    return add(() => drawn.entry.entries?.() ?? [], false);
  }

  function openLater(level: MenuLevel, drawn: DrawnEntry, delay: number): void {
    keep();

    opening = window.setTimeout(() => {
      openNested(level, drawn);
    }, delay);
  }

  function enter(level: MenuLevel, drawn: DrawnEntry): void {
    const nested = openNested(level, drawn);

    if (nested) {
      nested.isPinned = true;
      focusElement(enabledIn(nested)[0] ?? nested.box);
    }
  }

  function refresh(): void {
    for (const [depth, level] of levels.entries()) {
      const opener = levels[depth - 1];

      const isGone = (
        opener?.opened &&
        opener.drawn.get(opener.opened.entry.id) !== opener.opened
      );

      if (isGone || (opener && level.read().length === 0)) {
        closeFrom(depth);

        return;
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
