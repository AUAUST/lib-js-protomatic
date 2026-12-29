import { verdictNames } from "../../../contract/notes/constants.ts";
import { tagOf, type Tag } from "../../../contract/notes/index.ts";
import type { Reaction } from "../../client/index.ts";
import type { MenuEntry } from "../../menus/index.ts";
import { listTagEntries } from "../../tags/index.ts";
import { writeReactionName } from "./writeReactionName.ts";

interface ReactionEntriesOptions {
  /**
   * Those held now.
   */
  chosen: readonly Reaction[];
  /**
   * The tags to offer the names of.
   */
  known: readonly Tag[];
  onChoose: (reaction: Reaction) => void;
  /**
   * Its author wants to say more of one, chosen or not.
   */
  onWrite: (reaction: Reaction) => void;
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
  const names = chosen.map(writeReactionName);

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
      isChosen: names.includes(writeReactionName(reaction)),
      run: () => onChoose(reaction),
      aside: {
        text: "✎",
        label: `${text}, with a text`,
        run: () => onWrite(reaction),
      },
      ...(entries && { entries }),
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
      onName: (name) => onChoose(precise(name)),
    });
  }

  function toSubject(reaction: Reaction): MenuEntry {
    return toEntry(reaction, () => {
      return listUnder(
        reaction,
        (point) => ({ ...reaction, point }),
        (each) => toEntry(each),
      );
    });
  }

  return (["good", "bad"] as const).map((verdict) => {
    const reaction = {
      verdict,
      subject: null,
      point: null,
      text: "",
    };

    return toEntry(reaction, () => {
      return listUnder(
        reaction,
        (subject) => ({ ...reaction, subject }),
        toSubject,
      );
    });
  });
}
