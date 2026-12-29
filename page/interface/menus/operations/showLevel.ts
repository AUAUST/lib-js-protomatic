import { map, some, toArray } from "@auaust/toolkit/array";

import { amendEntry } from "#page/interface/menus/operations/amendEntry.ts";
import { drawEntry } from "#page/interface/menus/operations/drawEntry.ts";
import { focusElement } from "#page/interface/menus/operations/focusElement.ts";
import type { EntryEvents } from "#page/interface/menus/apis";
import type { MenuLevel } from "#page/interface/menus/types";

/**
 * Shows the entries of a menu as they are now.
 *
 * Leaves in the page each button still offered, as moving one would lose the
 * press or the focus it holds.
 */
export function showLevel(
  level: MenuLevel,
  root: ShadowRoot,
  events: EntryEvents,
): void {
  const { box } = level;

  const hadFocus = box.contains(root.activeElement);

  level.drawn = new Map(
    map(level.read(), (entry) => {
      const drawn = (
        level.drawn.get(entry.id) ?? drawEntry(level, entry, events)
      );

      amendEntry(drawn, entry);

      return [entry.id, drawn] as const;
    }),
  );

  const items = [
    ...map([...level.drawn.values()], ({ item }) => item),
    ...(level.foot ? [level.foot] : []),
  ];

  for (const child of toArray(box.children)) {
    if (!some(items, (item) => item === child)) {
      child.remove();
    }
  }

  for (const [index, item] of items.entries()) {
    if (box.children[index] !== item) {
      box.insertBefore(item, box.children[index] ?? null);
    }
  }

  const focused = root.activeElement;

  if (hadFocus && (!box.contains(focused) || focused?.matches(":disabled"))) {
    focusElement(box);
  }
}
