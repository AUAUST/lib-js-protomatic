import {
  filter,
  find,
  flatMap,
  map,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { toLowerCase } from "@auaust/toolkit/string";

import { isTagUnder, type Tag } from "#notes";
import type { MenuEntry } from "#page/interface/menus";

interface TagEntriesOptions {
  /**
   * What the names make more precise.
   */
  under: Tag;
  /**
   * The tags to take names from, in order.
   */
  known: readonly Tag[];
  toEntry(name: string): MenuEntry;
  /**
   * Its author typed a name, given as already offered when it is.
   */
  onName(name: string): void;
}

/**
 * An entry for each name, then the one taking another.
 */
export function listTagEntries({
  under,
  known,
  toEntry,
  onName,
}: TagEntriesOptions): readonly MenuEntry[] {
  const names = toDeduplicated(
    flatMap(
      filter(known, (tag) => isTagUnder(under, tag)),
      (tag) => {
        return tag[under.length] ?? [];
      },
    ),
  );

  return [
    ...map(names, toEntry),
    {
      id: "other…",
      text: "Other…",
      onType(typed) {
        const same = find(names, (name) => {
          return toLowerCase(name) === toLowerCase(typed);
        });

        onName(same ?? typed);
      },
    },
  ];
}
