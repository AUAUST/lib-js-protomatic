import { clamp, max } from "@auaust/toolkit/math";

import { gap } from "#page/interface/placing/constants";
import { readView } from "#page/interface/placing/utils/readView.ts";
import type { Point, Size } from "#page/interface/placing/types";

export function keepInView({ x, y }: Point, { width, height }: Size): Point {
  const view = readView();

  const left = view.left + gap;

  const top = view.top + gap;

  return {
    x: clamp(x, left, max(left, view.right - width - gap)),
    y: clamp(y, top, max(top, view.bottom - height - gap)),
  };
}
