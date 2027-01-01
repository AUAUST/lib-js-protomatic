import { flatMap, map, some } from "@auaust/toolkit/array";
import { entries, values } from "@auaust/toolkit/object";

import {
  commentName,
  defaultPoints,
  sidedPoints,
  sideNames,
  textNames,
  verdictNames,
} from "#notes/constants";
import { isTagUnder } from "#notes/utils/isTagUnder.ts";
import type { Tag } from "#notes/types";

function listPoint(point: Tag): readonly Tag[] {
  const isSided = some(sidedPoints, (sided) => isTagUnder(sided, point));

  return [
    point,
    ...(isSided
      ? map(sideNames, (side) => {
          return [...point, side];
        })
      : []),
  ];
}

/**
 * The tags every project offers, each after the one it makes more precise.
 */
export function listDefaultTags(): readonly Tag[] {
  return [
    ...map(values(textNames), (name) => [commentName, name]),
    ...flatMap(["good", "bad"] as const, (verdict) => {
      const name = verdictNames[verdict];

      return [
        [name],
        ...flatMap(entries(defaultPoints[verdict]), ([subject, points]) => {
          return [
            [name, subject],
            ...flatMap(points, (point) => listPoint([name, subject, point])),
          ];
        }),
      ];
    }),
  ];
}
