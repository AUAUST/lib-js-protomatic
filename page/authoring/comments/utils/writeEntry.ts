import { choiceNames } from "#notes/constants";
import { writeAnswer } from "#page/authoring/comments/utils/writeAnswer.ts";
import { writeTime } from "#page/authoring/comments/utils/writeTime.ts";
import type { ExchangeEntry } from "#exchange";

function writeDeed({
  text,
  choice,
}: Extract<ExchangeEntry, { speaker: "author" }>): string {
  if (choice !== undefined) {
    return choice === null ? "took the choice back" : choiceNames[choice];
  }

  return text ?? "changed the comment";
}

/**
 * One thing said of a comment as its author reads it, their own opened by "You".
 */
export function writeEntry(entry: ExchangeEntry): string {
  return entry.speaker === "agent"
    ? writeAnswer(entry)
    : `You, ${writeTime(entry.at)}: ${writeDeed(entry)}`;
}
