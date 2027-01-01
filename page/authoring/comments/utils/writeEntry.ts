import { filter, join } from "@auaust/toolkit/array";

import { writeTag } from "#notes";
import { choiceNames, confidentTag } from "#notes/constants";
import { writeAnswer } from "#page/authoring/comments/utils/writeAnswer.ts";
import { writeTime } from "#page/authoring/comments/utils/writeTime.ts";
import type { ExchangeEntry } from "#exchange";

function writeDeed({
  reply,
  choice,
}: Extract<ExchangeEntry, { speaker: "author" }>): string {
  if (choice !== undefined) {
    return choice === null ? "took the choice back" : choiceNames[choice];
  }

  if (reply === null) {
    return "changed the comment";
  }

  const { tag, text } = reply;

  const name = writeTag(tag);

  return name === writeTag(confidentTag)
    ? text
    : join(
        filter([name, text], (part) => part !== ""),
        ": ",
      );
}

/**
 * One thing said of a comment as its author reads it, their own opened by "You".
 */
export function writeEntry(entry: ExchangeEntry): string {
  return entry.speaker === "agent"
    ? writeAnswer(entry)
    : `You, ${writeTime(entry.at)}: ${writeDeed(entry)}`;
}
