import type { Selection } from "../apis/Selection.ts";
import { isStepped } from "../utils/isStepped.ts";
import { scrollerAround } from "../utils/scrollerAround.ts";
import { createNotchReader } from "./createNotchReader.ts";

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

    if (isFirst || !isStepped(scrolled)) {
      scrolled.scrollBy({
        left: deltaX,
        top: deltaY,
        behavior: "instant",
      });

      point(event);
    }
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
      scroll(event);

      return;
    }

    event.preventDefault();

    if (isNotch && Math.abs(deltaY) > Math.abs(deltaX)) {
      step(deltaY < 0 ? "out" : "in");
    }
  };
}
