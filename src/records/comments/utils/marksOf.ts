import { map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import type { SavedNote } from "#notes";
import type { Reported } from "#records/comments/types";

/**
 * When each comment had last changed, by its id.
 */
export function marksOf(comments: readonly SavedNote[]): Reported["comments"] {
  return fromEntries(
    map(comments, ({ id, changed = "" }) => {
      return [id, changed];
    }),
  );
}
