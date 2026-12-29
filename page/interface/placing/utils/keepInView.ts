import { clamp, max } from "@auaust/toolkit/math";

import { gap } from "#page/interface/placing/constants";
import { readView } from "#page/interface/placing/utils/readView.ts";
import type { Point, Size } from "#page/interface/placing/types";

export function keepInView({ x, y }: Point, { width, height }: Size): Point {
  const view = readView();

  return {
    x: clamp(x, gap, max(gap, view.width - width - gap)),
    y: clamp(y, gap, max(gap, view.height - height - gap)),
  };
}
