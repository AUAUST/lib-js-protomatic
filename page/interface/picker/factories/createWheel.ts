import { abs } from "@auaust/toolkit/math";

import { createNotchReader } from "#page/interface/picker/factories/createNotchReader.ts";
import { isStepped } from "#page/interface/picker/utils/isStepped.ts";
import { scrollerAround } from "#page/interface/picker/utils/scrollerAround.ts";
import type { Selection } from "#page/interface/picker/apis";

/**
 * Takes the wheel while picking: with `Alt`, each notch selects an element
 * further out or in; without, it scrolls the page as if nothing covered it.
 */
export function createWheel({
  pointed,
  point,
  rest,
  follow,
  step,
}: Selection): (event: WheelEvent) => void {
  const readNotch = createNotchReader();

  /**
   * Whether the swipe under way selects, whatever `Alt` becomes before it ends.
   */
  let isSelecting = false;

  /**
   * What the swipe under way scrolls, `null` for the window, which scrolls by
   * itself, and `undefined` until it moves.
   */
  let scrolled: Element | null | undefined;

  /**
   * Scrolls by hand what the shield keeps the wheel from, the window aside.
   */
  function scroll(event: WheelEvent): void {
    const { cancelable, deltaX, deltaY } = event;

    const isFirst = scrolled === undefined && (deltaX !== 0 || deltaY !== 0);

    const under = pointed();

    if (isFirst && under) {
      scrolled = scrollerAround(under, event);
    }

    if (!scrolled || !cancelable) {
      return;
    }

    event.preventDefault();

    if (!isFirst && isStepped(scrolled)) {
      return;
    }

    scrolled.scrollBy({
      left: deltaX,
      top: deltaY,
      behavior: "instant",
    });

    point(event);
  }

  return (event) => {
    if (event.ctrlKey) {
      return;
    }

    const { altKey, cancelable, deltaX, deltaY } = event;

    const { isNotch, isStart } = readNotch(event);

    rest(event);
    follow(event);

    if (isStart || isNotch) {
      isSelecting = altKey && cancelable;
      scrolled = undefined;
    }

    if (!isSelecting) {
      return void scroll(event);
    }

    event.preventDefault();

    if (isNotch && abs(deltaY) > abs(deltaX)) {
      step(deltaY < 0 ? "out" : "in");
    }
  };
}
