import type { ScrollKeeper } from "#page/features/trying/apis";
import type { Point } from "#page/interface/placing";

export function createScrollKeeper(): ScrollKeeper {
  let wanted: Point = { x: 0, y: 0 };

  /**
   * Where a content too short left the page, short of the place wanted.
   */
  let reached: Point | null = null;

  return {
    read() {
      const now = { x: scrollX, y: scrollY };

      if (reached?.x !== now.x || reached.y !== now.y) {
        wanted = now;
      }
    },
    restore() {
      scrollTo({
        left: wanted.x,
        top: wanted.y,
        behavior: "instant",
      });

      reached = { x: scrollX, y: scrollY };
    },
  };
}
