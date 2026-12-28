import type { Reaction } from "../../client/index.ts";
import type { MenuEntry } from "../../menus/index.ts";
import { presets, verdicts } from "../constants.ts";
import { writeReactionName } from "./writeReactionName.ts";

interface ReactionEntriesOptions {
  /**
   * Those held now.
   */
  chosen: readonly Reaction[];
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
  onChoose,
  onWrite,
}: ReactionEntriesOptions): readonly MenuEntry[] {
  const names = chosen.map(writeReactionName);

  function toEntry(
    verdict: Reaction["verdict"],
    subject: string | null,
    point: string | null,
    entries?: () => readonly MenuEntry[],
  ): MenuEntry {
    const reaction = {
      verdict,
      subject,
      point,
      text: "",
    };

    const text = point ?? subject ?? verdicts[verdict];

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

  return (["good", "bad"] as const).map((verdict) => {
    return toEntry(verdict, null, null, () => {
      return Object.entries(presets[verdict]).map(([subject, points]) => {
        return toEntry(verdict, subject, null, () => {
          return points.map((point) => toEntry(verdict, subject, point));
        });
      });
    });
  });
}
