import type { SightReader } from "#page/features/bar/types";
import type { Point } from "#page/interface/placing";

const options = { capture: true, passive: true };

/**
 * Looks at the mouse while it was used last, and at the screen once the
 * page scrolled since.
 */
export function createSightReader(): SightReader {
  let mouse: Point | null = null;

  let isAtMouse = false;

  /**
   * A page scrolling under a still mouse moves it nowhere.
   */
  function follow(event: PointerEvent): void {
    if (event.pointerType === "touch") {
      return;
    }

    const { type, clientX: x, clientY: y } = event;

    const hasMoved = mouse !== null && (mouse.x !== x || mouse.y !== y);

    isAtMouse ||= hasMoved || type === "pointerdown";
    mouse = { x, y };
  }

  globalThis.addEventListener("pointermove", follow, options);
  globalThis.addEventListener("pointerdown", follow, options);

  document.addEventListener(
    "scroll",
    ({ target }) => {
      if (target === document) {
        isAtMouse = false;
      }
    },
    options,
  );

  return () => {
    return isAtMouse ? mouse : null;
  };
}
