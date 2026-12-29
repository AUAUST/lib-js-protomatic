import type { Point } from "../../placing/index.ts";
import type { EntryTyping } from "../apis/EntryTyping.ts";
import type { MenuHover } from "../apis/MenuHover.ts";
import type { MenuLevels } from "../apis/MenuLevels.ts";
import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";
import { isHeading } from "../utils/isHeading.ts";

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

    const depth = levels.list().indexOf(level);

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
    if (!typing.isTyping()) {
      const pinned = levels.list().findLastIndex(({ isPinned }) => isPinned);

      levels.closeFrom(pinned + 1);
    }
  }

  function stay(): void {
    clearTimeout(leaving);
  }

  function leave(): void {
    levels.keep();
    stay();
    leaving = window.setTimeout(retreat, leavingDelay);
  }

  return {
    aim,
    leave,
    stay,
  };
}
