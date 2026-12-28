import type { Movable, MovableOptions } from "../apis/Movable.ts";
import { keepInView } from "../utils/placeBeside.ts";
import { readPoint, type Point } from "../utils/readPoint.ts";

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
  { grip, name }: MovableOptions,
): Movable {
  const key = name === null ? null : `protomatic:place:${name}`;

  let moved = key === null ? null : readPoint(localStorage.getItem(key));

  /**
   * Where the box is for now, its own place aside.
   */
  let brought: Point | null = null;

  let shift: Point = { x: 0, y: 0 };

  let hasDragged = false;

  let held: HTMLElement | null = null;

  function readyGrip(): void {
    const current = grip();

    if (current !== held) {
      held?.style.removeProperty("cursor");
      held?.style.removeProperty("touch-action");
      current.style.cursor = "grab";
      current.style.touchAction = "none";
      held = current;
    }
  }

  function isOnGrip(event: Event): boolean {
    const path = event.composedPath();

    return path.includes(grip()) && !isField(path[0]);
  }

  function place(): void {
    readyGrip();

    const target = brought ?? moved;

    if (!target || box.getClientRects().length === 0) {
      return;
    }

    const { left, top, width, height } = box.getBoundingClientRect();

    const applied = box.style.translate === "" ? { x: 0, y: 0 } : shift;

    const { x, y } = keepInView(target, { width, height });

    shift = { x: applied.x + x - left, y: applied.y + y - top };
    box.style.translate = `${shift.x}px ${shift.y}px`;
  }

  function reset(): void {
    moved = null;
    box.style.translate = "";
  }

  function bring(point: Point): void {
    brought = point;
    place();
  }

  function sendBack(): void {
    brought = null;

    if (moved) {
      place();
    } else {
      box.style.translate = "";
    }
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

      if (!hasDragged && Math.hypot(x, y) < slack) {
        return;
      }

      if (!hasDragged) {
        hasDragged = true;
        box.setPointerCapture(press.pointerId);
      }

      const dragged = { x: left + x, y: top + y };

      if (brought) {
        brought = dragged;
      } else {
        moved = dragged;
      }

      place();
    }

    function release(event: PointerEvent): void {
      if (event.pointerId !== press.pointerId) {
        return;
      }

      ending.abort();

      if (hasDragged && key && !brought) {
        const { x, y } = box.getBoundingClientRect();

        localStorage.setItem(key, JSON.stringify({ x, y }));
      }
    }

    window.addEventListener("pointermove", drag, options);
    window.addEventListener("pointerup", release, options);
    window.addEventListener("pointercancel", release, options);
  }

  function onResize(): void {
    if (box.isConnected) {
      place();
    } else {
      window.removeEventListener("resize", onResize);
    }
  }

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
      if (hasDragged) {
        hasDragged = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    { capture: true },
  );

  window.addEventListener("resize", onResize);
  new ResizeObserver(place).observe(box);

  return {
    isMoved: () => moved !== null,
    place,
    reset,
    bring,
    sendBack,
  };
}
