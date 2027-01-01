import { map } from "@auaust/toolkit/array";

import { listNames } from "#page/authoring/tags/utils/listNames.ts";
import { readTyped } from "#page/authoring/tags/utils/readTyped.ts";
import type { Tag } from "#notes";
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
  const names = listNames(under, known);

  return [
    ...map(names, toEntry),
    {
      id: "other…",
      text: "Other…",
      onType: (typed) => void onName(readTyped(typed, names)),
    },
  ];
}
