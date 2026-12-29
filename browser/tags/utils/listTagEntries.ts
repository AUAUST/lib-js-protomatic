import { isTagUnder, type Tag } from "../../../contract/notes/index.ts";
import type { MenuEntry } from "../../menus/index.ts";

interface TagEntriesOptions {
  /**
   * What the names make more precise.
   */
  under: Tag;
  /**
   * The tags to take names from, in order.
   */
  known: readonly Tag[];
  toEntry: (name: string) => MenuEntry;
  /**
   * Its author typed a name, given as already offered when it is.
   */
  onName: (name: string) => void;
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
  const names = [
    ...new Set(
      known
        .filter((tag) => isTagUnder(under, tag))
        .flatMap((tag) => tag[under.length] ?? []),
    ),
  ];

  return [
    ...names.map(toEntry),
    {
      id: "other…",
      text: "Other…",
      onType(typed) {
        const same = names.find((name) => {
          return name.toLowerCase() === typed.toLowerCase();
        });

        onName(same ?? typed);
      },
    },
  ];
}
