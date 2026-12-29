import { boundsOf } from "#page/reading/elements/utils/boundsOf.ts";

export function centerOf(element: Element): { x: number; y: number } {
  const { left, top, width, height } = boundsOf(element);

  return { x: left + width / 2, y: top + height / 2 };
}
