import { findLast } from "@auaust/toolkit/array";

import { readAsked } from "#reporting/reports/utils/readAsked.ts";
import { writeLines } from "#reporting/reports/utils/writeLines.ts";
import type { ExchangeEntry } from "#exchange";

const asks = {
  keep: {
    whole: "Keep: the change holds. Take out what was temporary, if anything",
    proof: "Keep: the proof holds. Write it cleanly, looking the same, and take out the proof, marked in the code with this id",
  },
  drop: {
    whole: "Drop: the direction was wrong. Restore what stood before the edits of this comment, those of others kept, asking its author where later edits leave that unclear",
    proof: "Drop: the direction was wrong. Take out the proof, marked in the code with this id, and restore what stood before, the edits of other comments kept",
  },
} as const;

/**
 * Tells the reply, Keep or Drop no agent answered yet, as what its
 * comment asks now.
 */
export function writeAsked(
  exchange: readonly ExchangeEntry[],
  isDraft: boolean,
): readonly string[] {
  const asked = readAsked(exchange);

  if (asked?.speaker !== "author") {
    return [];
  }

  const { at, text, choice } = asked;

  if (choice) {
    const edited = findLast(exchange, (entry) => {
      return entry.speaker === "agent" && entry.edit !== undefined;
    });

    const isProof = edited?.speaker === "agent" && edited.edit === "proof";

    return [
      `Asked now, ${at}: ${asks[choice][isProof ? "proof" : "whole"]}. Then answer \`done\`, which closes it.`,
    ];
  }

  return text === null
    ? []
    : [
        `Asked now, ${at}${isDraft ? " (draft, may stop short)" : ""}: ${writeLines(text)}`,
      ];
}
