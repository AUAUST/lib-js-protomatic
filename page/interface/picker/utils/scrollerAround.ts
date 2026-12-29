import { abs } from "@auaust/toolkit/math";

import { ancestorsOf } from "#page/reading/elements";

const scrolling = new Set(["auto", "scroll"]);

/**
 * Whether the window scrolls in its place, as it does for a body the root
 * leaves its overflow to.
 */
function isWindow(element: Element): boolean {
  const { documentElement, body } = document;

  return (
    element === documentElement ||
    (element === body &&
      getComputedStyle(documentElement).overflowY === "visible")
  );
}

function takesWheel(element: Element, { deltaX, deltaY }: WheelEvent): boolean {
  const {
    overflowX,
    overflowY,
    overscrollBehaviorX,
    overscrollBehaviorY,
    direction,
  } = getComputedStyle(element);

  const isVertical = abs(deltaY) >= abs(deltaX);

  const length = isVertical
    ? element.scrollHeight - element.clientHeight
    : element.scrollWidth - element.clientWidth;

  if (length <= 0 || !scrolling.has(isVertical ? overflowY : overflowX)) {
    return false;
  }

  const start = !isVertical && direction === "rtl" ? -length : 0;

  const position = isVertical ? element.scrollTop : element.scrollLeft;

  const isAtEnd = (isVertical ? deltaY : deltaX) < 0
    ? position <= start
    : position >= start + length - 1;

  const chains = isVertical ? overscrollBehaviorY : overscrollBehaviorX;

  return !isAtEnd || chains !== "auto";
}

/**
 * The innermost element a wheel over `element` would scroll, `null` when
 * that is the window.
 */
// @debt a frame under the pointer is not scrolled, and a scroller of another containing block than its parent's is followed by its parents
export function scrollerAround(
  element: Element,
  event: WheelEvent,
): Element | null {
  for (const around of [element, ...ancestorsOf(element)]) {
    if (isWindow(around)) {
      return null;
    }

    if (takesWheel(around, event)) {
      return around;
    }

    if (getComputedStyle(around).position === "fixed") {
      return null;
    }
  }

  return null;
}
