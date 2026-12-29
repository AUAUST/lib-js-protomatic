import { find, findIndex, at as toolkitAt } from "@auaust/toolkit/array";

import { focusElement } from "#page/interface/menus/operations/focusElement.ts";
import { enabledIn } from "#page/interface/menus/utils/enabledIn.ts";
import type { EntryTyping, MenuLevels } from "#page/interface/menus/apis";
import type { MenuLevel } from "#page/interface/menus/types";

function isWriting({ activeElement }: ShadowRoot): boolean {
  return (
    activeElement instanceof HTMLTextAreaElement && activeElement.value !== ""
  );
}

/**
 * From what stands under the entries, moves as from the first one.
 */
function step(root: ShadowRoot, level: MenuLevel, by: number): void {
  const buttons = enabledIn(level);

  const at = findIndex(buttons, (button) => {
    return button.parentElement?.contains(root.activeElement);
  });

  const isUnder = level.foot?.contains(root.activeElement) ?? false;

  const from = at < 0 && (by < 0 || isUnder) ? 0 : at;

  focusElement(toolkitAt(buttons, (from + by) % buttons.length));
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

  const drawn = find([...level.drawn.values()], ({ item }) => {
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

  return !isWriting(root) && takeArrow(key, root, levels);
}
