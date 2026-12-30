import { includes } from "@auaust/toolkit/array";
import { hypot } from "@auaust/toolkit/math";

import { followView } from "#page/interface/placing/operations/followView.ts";
import { keepInView } from "#page/interface/placing/utils/keepInView.ts";
import { readPoint } from "#page/interface/placing/utils/readPoint.ts";
import type { Movable } from "#page/interface/placing/apis";
import type { MovableOptions, Point } from "#page/interface/placing/types";

/**
 * How far the pointer goes before a press becomes a move.
 */
const slack = 4;

function isField(target: EventTarget | undefined): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

export function createMovable(
  box: HTMLElement,
  { grip, name, isKeptInView = false, onDrag }: MovableOptions,
): Movable {
  const key = name === null ? null : `protomatic:place:${name}`;

  let moved = key === null ? null : readPoint(localStorage.getItem(key));

  let shift: Point = { x: 0, y: 0 };

  let hasDragged = false;

  let held: HTMLElement | null = null;

  function readyGrip(): void {
    const current = grip();

    if (current === held) {
      return;
    }

    held?.style.removeProperty("cursor");
    held?.style.removeProperty("touch-action");
    current.style.cursor = "grab";
    current.style.touchAction = "none";
    held = current;
  }

  function isOnGrip(event: Event): boolean {
    const path = event.composedPath();

    return includes(path, grip()) && !isField(path[0]);
  }

  function place(): void {
    readyGrip();

    if ((!moved && !isKeptInView) || box.getClientRects().length === 0) {
      return;
    }

    const { left, top, width, height } = box.getBoundingClientRect();

    const applied = box.style.translate === "" ? { x: 0, y: 0 } : shift;

    const resting = { x: left - applied.x, y: top - applied.y };

    const { x, y } = keepInView(moved ?? resting, { width, height });

    // @debt a panel of the page is shifted too far under a zoom of its page, as the shift is zoomed again: divide it by the zoom of the box
    shift = { x: applied.x + x - left, y: applied.y + y - top };
    box.style.translate = `${shift.x}px ${shift.y}px`;
  }

  function move(to: Point | null): void {
    moved = to;
    box.style.translate = "";
    place();
  }

  function hold(press: PointerEvent): void {
    hasDragged = false;

    if (press.button !== 0 || !isOnGrip(press)) {
      return;
    }

    const { left, top } = box.getBoundingClientRect();

    const ending = new AbortController();

    const options = { capture: true, signal: ending.signal };

    function drag(event: PointerEvent): void {
      if (event.pointerId !== press.pointerId) {
        return;
      }

      const x = event.clientX - press.clientX;

      const y = event.clientY - press.clientY;

      if (!hasDragged && hypot(x, y) < slack) {
        return;
      }

      if (!hasDragged) {
        hasDragged = true;
        box.setPointerCapture(press.pointerId);
      }

      moved = { x: left + x, y: top + y };
      place();
      onDrag?.();
    }

    function release(event: PointerEvent): void {
      if (event.pointerId !== press.pointerId) {
        return;
      }

      ending.abort();

      if (hasDragged && key) {
        localStorage.setItem(key, JSON.stringify(moved));
      }
    }

    globalThis.addEventListener("pointermove", drag, options);
    globalThis.addEventListener("pointerup", release, options);
    globalThis.addEventListener("pointercancel", release, options);
  }

  const leave = followView(() => {
    if (box.isConnected) {
      place();
    } else {
      leave();
    }
  });

  readyGrip();
  box.addEventListener("pointerdown", hold);

  for (const type of ["selectstart", "dragstart"]) {
    box.addEventListener(type, (event) => {
      if (isOnGrip(event)) {
        event.preventDefault();
      }
    });
  }

  box.addEventListener(
    "click",
    (event) => {
      if (!hasDragged) {
        return;
      }

      hasDragged = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true },
  );

  new ResizeObserver(place).observe(box);

  return {
    moved: () => moved,
    place,
    move,
  };
}
