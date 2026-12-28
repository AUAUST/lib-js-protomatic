import { flatMap, map } from "@auaust/toolkit/array";
import { entries, values } from "@auaust/toolkit/object";

import {
  commentName,
  defaultPoints,
  textNames,
  verdictNames,
} from "#notes/constants";
import type { Tag } from "#notes/types";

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
            ...map(points, (point) => [name, subject, point]),
          ];
        }),
      ];
    }),
  ];
}
