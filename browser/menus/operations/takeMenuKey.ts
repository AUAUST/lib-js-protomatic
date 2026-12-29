import type { EntryTyping } from "../apis/EntryTyping.ts";
import type { MenuLevels } from "../apis/MenuLevels.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";
import { enabledIn } from "../utils/enabledIn.ts";
import { focusElement } from "./focusElement.ts";

function step(root: ShadowRoot, level: MenuLevel, by: number): void {
  const buttons = enabledIn(level);

  const at = buttons.findIndex((button) => {
    return button.parentElement?.contains(root.activeElement);
  });

  const from = at < 0 && by < 0 ? 0 : at;

  focusElement(buttons.at((from + by) % buttons.length));
}

function takeArrow(key: string, root: ShadowRoot, levels: MenuLevels): boolean {
  const depth = levels.focused();

  const level = levels.list()[depth];

  if (!level) {
    return false;
  }

  const isInRow = depth === 0;

  const by = {
    [isInRow ? "ArrowRight" : "ArrowDown"]: 1,
    [isInRow ? "ArrowLeft" : "ArrowUp"]: -1,
  }[key];

  if (by !== undefined) {
    step(root, level, by);

    return true;
  }

  if (key === "ArrowLeft") {
    levels.closeFrom(depth);

    return true;
  }

  const isEntering = isInRow
    ? key === "ArrowDown" || key === "ArrowUp"
    : key === "ArrowRight";

  const drawn = [...level.drawn.values()].find(({ item }) => {
    return item.contains(root.activeElement);
  });

  if (isEntering && drawn) {
    levels.enter(level, drawn);
  }

  return isEntering;
}

/**
 * Moves in the open menus by a key, and tells whether it was one of theirs.
 */
export function takeMenuKey(
  event: KeyboardEvent,
  root: ShadowRoot,
  levels: MenuLevels,
  typing: EntryTyping,
  close: () => void,
): boolean {
  const { key, altKey, ctrlKey, metaKey, isComposing } = event;

  const { length } = levels.list();

  if (length === 0 || isComposing || altKey || ctrlKey || metaKey) {
    return false;
  }

  const typed = typing.takeKey(key);

  if (typed !== null) {
    return typed;
  }

  if (key === "Escape") {
    if (length > 1) {
      levels.closeFrom(length - 1);
    } else {
      close();
    }

    return true;
  }

  return takeArrow(key, root, levels);
}
