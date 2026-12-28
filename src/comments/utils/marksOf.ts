import { map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import type { Reported, SavedComment } from "#comments/types";

/**
 * When each comment had last changed, by its id.
 */
export function marksOf(
  comments: readonly SavedComment[],
): Reported["comments"] {
  return fromEntries(
    map(comments, ({ id, changed = "" }) => {
      return [id, changed];
    }),
  );
}
