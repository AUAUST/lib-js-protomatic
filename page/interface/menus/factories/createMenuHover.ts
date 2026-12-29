import { findLastIndex, indexOf } from "@auaust/toolkit/array";

import { isHeading } from "#page/interface/menus/utils/isHeading.ts";
import type {
  EntryTyping,
  MenuHover,
  MenuLevels,
} from "#page/interface/menus/apis";
import type { DrawnEntry, MenuLevel } from "#page/interface/menus/types";
import type { Point } from "#page/interface/placing";

/**
 * What a mouse heading to the open menu may take to reach it, in milliseconds.
 */
const headingDelay = 120;

/**
 * How long what hovering opened stays once the mouse left, in milliseconds.
 */
const leavingDelay = 450;

export function createMenuHover(
  levels: MenuLevels,
  typing: EntryTyping,
): MenuHover {
  let mouse: Point = { x: 0, y: 0 };

  let leaving = 0;

  function aim(level: MenuLevel, drawn: DrawnEntry, to: Point): void {
    const from = mouse;

    const depth = indexOf(levels.list(), level);

    const next = levels.list()[depth + 1]?.box.getBoundingClientRect();

    mouse = to;
    levels.keep();

    if (typing.isTyping()) {
      return;
    }

    if (next && isHeading(from, to, next, depth === 0)) {
      levels.openLater(level, drawn, headingDelay);
    } else {
      levels.openNested(level, drawn);
    }
  }

  function retreat(): void {
    if (typing.isTyping()) {
      return;
    }

    const pinned = findLastIndex(levels.list(), ({ isPinned }) => isPinned);

    levels.closeFrom(pinned + 1);
  }

  function stay(): void {
    clearTimeout(leaving);
  }

  function leave(): void {
    levels.keep();
    stay();
    leaving = globalThis.setTimeout(retreat, leavingDelay);
  }

  return {
    aim,
    leave,
    stay,
  };
}
