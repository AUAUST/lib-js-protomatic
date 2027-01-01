import { filter, flatMap, toDeduplicated } from "@auaust/toolkit/array";

import { isTagUnder, type Tag } from "#notes";

/**
 * The names making a tag more precise, by one level, in the order known.
 */
export function listNames(
  under: Tag,
  known: readonly Tag[],
): readonly string[] {
  return toDeduplicated(
    flatMap(
      filter(known, (tag) => isTagUnder(under, tag)),
      (tag) => {
        return tag[under.length] ?? [];
      },
    ),
  );
}
