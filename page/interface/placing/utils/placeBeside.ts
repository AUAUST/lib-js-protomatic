import { filter, flatMap } from "@auaust/toolkit/array";
import { max, min } from "@auaust/toolkit/math";

import { gap } from "#page/interface/placing/constants";
import { keepInView } from "#page/interface/placing/utils/keepInView.ts";
import { readView } from "#page/interface/placing/utils/readView.ts";
import type { Point, Size } from "#page/interface/placing/types";

/**
 * Where a box goes to stay in view beside an element, covering it only when
 * nothing else fits. It leaves the room to grow by `reserve` where it can.
 */
export function placeBeside(
  element: DOMRect | null,
  { width, height }: Size,
  reserve = 0,
): Point {
  const view = readView();

  if (!element) {
    return keepInView(
      { x: view.right, y: view.top + (view.height - height) / 2 },
      { width, height },
    );
  }

  const { left, right, top, bottom } = element;

  const fitting = flatMap([height + reserve, height], (tall) => {
    const { x, y } = keepInView({ x: left, y: top }, { width, height: tall });

    return filter(
      [
        {
          x,
          y: max(bottom, view.top) + gap,
          fits: bottom + gap + tall + gap <= view.bottom,
        },
        {
          x,
          y: min(top, view.bottom) - gap - tall,
          fits: top - gap - tall >= view.top + gap,
        },
        {
          x: right + gap,
          y,
          fits: right + gap + width + gap <= view.right,
        },
        {
          x: left - gap - width,
          y,
          fits: left - gap - width >= view.left + gap,
        },
      ],
      ({ fits }) => fits,
    );
  });

  return keepInView(fitting[0] ?? { x: left - gap - width, y: top }, {
    width,
    height,
  });
}
