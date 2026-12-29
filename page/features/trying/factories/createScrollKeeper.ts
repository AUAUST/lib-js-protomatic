import type { ScrollKeeper } from "#page/features/trying/apis";
import type { Point } from "#page/interface/placing";

export function createScrollKeeper(): ScrollKeeper {
  let isHeld = false;

  let wanted: Point = { x: 0, y: 0 };

  /**
   * Where a content too short left the page, short of the place wanted.
   */
  let reached: Point | null = null;

  return {
    read() {
      if (isHeld) {
        return;
      }

      isHeld = true;

      const now = { x: scrollX, y: scrollY };

      if (reached?.x !== now.x || reached.y !== now.y) {
        wanted = now;
      }
    },
    restore() {
      if (!isHeld) {
        return;
      }

      isHeld = false;

      scrollTo({
        left: wanted.x,
        top: wanted.y,
        behavior: "instant",
      });

      reached = { x: scrollX, y: scrollY };
    },
  };
}
