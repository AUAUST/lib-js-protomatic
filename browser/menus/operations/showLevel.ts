import type { EntryEvents } from "../apis/EntryEvents.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";
import { amendEntry } from "./amendEntry.ts";
import { drawEntry } from "./drawEntry.ts";
import { focusElement } from "./focusElement.ts";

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
    level.read().map((entry) => {
      const drawn = (
        level.drawn.get(entry.id) ?? drawEntry(level, entry, events)
      );

      amendEntry(drawn, entry);

      return [entry.id, drawn];
    }),
  );

  const items = [...level.drawn.values()].map(({ item }) => item);

  for (const child of [...box.children]) {
    if (!items.some((item) => item === child)) {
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
