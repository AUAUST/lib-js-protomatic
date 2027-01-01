import { last, map, some } from "@auaust/toolkit/array";

import { isTagUnder, writeTag, type Tag } from "#notes";
import { verdictNames } from "#notes/constants";
import { listTagEntries } from "#page/authoring/tags";
import type { MenuEntry } from "#page/interface/menus";

/**
 * How deep a reaction goes wherever it starts: its verdict, subject and point.
 */
const usualDepth = 3;

interface ReactionEntriesOptions {
  /**
   * Those held now.
   */
  chosen: readonly Tag[];
  /**
   * The tags to offer the names of.
   */
  known: readonly Tag[];
  onChoose(reaction: Tag): void;
  /**
   * Its author wants to say more of one, chosen or not, missing where choosing
   * one ends the choice.
   */
  onWrite?(reaction: Tag): void;
}

/**
 * The verdicts to choose from, each opening its subjects, each subject its
 * points, and a point what is known to make it more precise, to any depth.
 */
export function listReactionEntries({
  chosen,
  known,
  onChoose,
  onWrite,
}: ReactionEntriesOptions): readonly MenuEntry[] {
  const names = new Set(map(chosen, writeTag));

  return map(["good", "bad"] as const, (verdict) => {
    function isOpening(reaction: Tag): boolean {
      return (
        reaction.length < usualDepth ||
        some(known, (tag) => {
          return tag.length > reaction.length && isTagUnder(reaction, tag);
        })
      );
    }

    function toEntry(reaction: Tag): MenuEntry {
      const text = last(reaction) ?? "";

      return {
        id: text,
        text,
        tone: verdict,
        isChosen: names.has(writeTag(reaction)),
        run: () => void onChoose(reaction),
        ...(onWrite && {
          aside: {
            text: "✎",
            label: `${text}, with a text`,
            run: () => void onWrite(reaction),
          },
        }),
        ...(isOpening(reaction) && {
          entries: () => listUnder(reaction),
          isOpenedFirst: !onWrite,
        }),
      };
    }

    /**
     * What makes `around` more precise.
     */
    function listUnder(around: Tag): readonly MenuEntry[] {
      return listTagEntries({
        under: around,
        known,
        toEntry: (name) => toEntry([...around, name]),
        onName: (name) => void onChoose([...around, name]),
      });
    }

    return toEntry([verdictNames[verdict]]);
  });
}
