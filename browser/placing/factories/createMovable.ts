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

  let shift: Point = { x: 0, y: 0 };

  let hasDragged = false;

  function place(): void {
    if (!moved || box.getClientRects().length === 0) {
      return;
    }

    const { left, top, width, height } = box.getBoundingClientRect();

    const applied = box.style.translate === "" ? { x: 0, y: 0 } : shift;

    const { x, y } = keepInView(moved, { width, height });

    shift = { x: applied.x + x - left, y: applied.y + y - top };
    box.style.translate = `${shift.x}px ${shift.y}px`;
  }

  function reset(): void {
    moved = null;
    box.style.translate = "";
  }

  function hold(press: PointerEvent): void {
    hasDragged = false;

    if (press.button !== 0 || isField(press.composedPath()[0])) {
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
        grip.setPointerCapture(press.pointerId);
      }

      moved = { x: left + x, y: top + y };
      place();
    }

    function release(event: PointerEvent): void {
      if (event.pointerId !== press.pointerId) {
        return;
      }

      ending.abort();

      if (hasDragged && key) {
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

  grip.style.cursor = "grab";
  grip.style.touchAction = "none";
  grip.addEventListener("pointerdown", hold);

  for (const type of ["selectstart", "dragstart"]) {
    grip.addEventListener(type, (event) => {
      if (!isField(event.composedPath()[0])) {
        event.preventDefault();
      }
    });
  }

  grip.addEventListener(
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
  };
}
