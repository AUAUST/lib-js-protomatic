import { filter, find, map } from "@auaust/toolkit/array";

import { isSameEntry } from "#notes/utils/isSameEntry.ts";
import type { Entry } from "#notes/types";

/**
 * Dates entries written over their `former` ones: one saying the same keeps its
 * date, which tells two alike apart, any other taking `changed`.
 */
export function dateEntries(
  entries: readonly Entry[],
  former: readonly Entry[],
  changed: string,
): readonly Entry[] {
  const left = new Set(former);

  return map(entries, (entry) => {
    const same = filter([...left], (other) => isSameEntry(entry, other));

    const own = (
      find(same, (other) => other.changed === entry.changed) ?? same[0]
    );

    if (own === undefined) {
      return { ...entry, changed };
    }

    left.delete(own);

    return own;
  });
}
