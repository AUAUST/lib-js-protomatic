import { clamp } from "@auaust/toolkit/math";

import type { Point } from "./readPoint.ts";
import { readView, type Size } from "./readView.ts";

const gap = 8;

export function keepInView({ x, y }: Point, { width, height }: Size): Point {
  const view = readView();

  return {
    x: clamp(x, gap, Math.max(gap, view.width - width - gap)),
    y: clamp(y, gap, Math.max(gap, view.height - height - gap)),
  };
}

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
      { x: view.width, y: (view.height - height) / 2 },
      { width, height },
    );
  }

  const { left, right, top, bottom } = element;

  const fitting = [height + reserve, height].flatMap((tall) => {
    const { x, y } = keepInView({ x: left, y: top }, { width, height: tall });

    return [
      {
        x,
        y: Math.max(bottom + gap, gap),
        fits: bottom + gap + tall + gap <= view.height,
      },
      {
        x,
        y: Math.min(top - gap, view.height - gap) - tall,
        fits: top - gap - tall >= gap,
      },
      {
        x: right + gap,
        y,
        fits: right + gap + width + gap <= view.width,
      },
      {
        x: left - gap - width,
        y,
        fits: left - gap - width >= gap,
      },
    ].filter(({ fits }) => fits);
  });

  return keepInView(fitting[0] ?? { x: left - gap - width, y: top }, {
    width,
    height,
  });
}
