import { round } from "@auaust/toolkit/math";

import type { MeasuredElement } from "#checks/types";

export function compareBox(
  before: MeasuredElement["box"],
  after: MeasuredElement["box"],
): readonly string[] {
  const x = round(after.x - before.x);

  const y = round(after.y - before.y);

  const isResized = (
    before.width !== after.width || before.height !== after.height
  );

  return [
    ...(isResized
      ? [
          `size ${before.width}×${before.height} → ${after.width}×${after.height}`,
        ]
      : []),
    ...(x !== 0 || y !== 0 ? [`moved ${x},${y}`] : []),
  ];
}
