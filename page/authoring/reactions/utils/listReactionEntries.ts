import { map } from "@auaust/toolkit/array";

import { tagOf, type Tag } from "#notes";
import { verdictNames } from "#notes/constants";
import { writeReactionName } from "#page/authoring/reactions/utils/writeReactionName.ts";
import { listTagEntries } from "#page/authoring/tags";
import type { Reaction } from "#page/authoring/client";
import type { MenuEntry } from "#page/interface/menus";

interface ReactionEntriesOptions {
  /**
   * Those held now.
   */
  chosen: readonly Reaction[];
  /**
   * The tags to offer the names of.
   */
  known: readonly Tag[];
  onChoose(reaction: Reaction): void;
  /**
   * Its author wants to say more of one, chosen or not, missing where choosing
   * one ends the choice.
   */
  onWrite?(reaction: Reaction): void;
}

/**
 * The verdicts to choose from, each opening its subjects, and each
 * subject its points.
 */
export function listReactionEntries({
  chosen,
  known,
  onChoose,
  onWrite,
}: ReactionEntriesOptions): readonly MenuEntry[] {
  const names = new Set(map(chosen, writeReactionName));

  function toEntry(
    reaction: Reaction,
    entries?: () => readonly MenuEntry[],
  ): MenuEntry {
    const { verdict, subject, point } = reaction;

    const text = point ?? subject ?? verdictNames[verdict];

    return {
      id: text,
      text,
      tone: verdict,
      isChosen: names.has(writeReactionName(reaction)),
      run: () => void onChoose(reaction),
      ...(onWrite && {
        aside: {
          text: "✎",
          label: `${text}, with a text`,
          run: () => void onWrite(reaction),
        },
      }),
      ...(entries && { entries, isOpenedFirst: !onWrite }),
    };
  }

  /**
   * What makes `around` more precise, `precise` naming one.
   */
  function listUnder(
    around: Reaction,
    precise: (name: string) => Reaction,
    toNested: (reaction: Reaction) => MenuEntry,
  ): readonly MenuEntry[] {
    return listTagEntries({
      under: tagOf(around),
      known,
      toEntry: (name) => toNested(precise(name)),
      onName: (name) => void onChoose(precise(name)),
    });
  }

  function toSubject(reaction: Reaction): MenuEntry {
    return toEntry(reaction, () => {
      return listUnder(
        reaction,
        (point) => {
          return { ...reaction, point };
        },
        (each) => toEntry(each),
      );
    });
  }

  return map(["good", "bad"] as const, (verdict) => {
    const reaction = {
      verdict,
      subject: null,
      point: null,
      text: "",
    };

    return toEntry(reaction, () => {
      return listUnder(
        reaction,
        (subject) => {
          return { ...reaction, subject };
        },
        toSubject,
      );
    });
  });
}
