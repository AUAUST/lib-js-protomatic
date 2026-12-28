import { map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import type { Reported } from "#comments/types";
import type { SavedNote } from "#notes";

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
