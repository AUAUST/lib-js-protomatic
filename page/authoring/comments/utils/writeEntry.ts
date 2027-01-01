import { writeAnswer } from "#page/authoring/comments/utils/writeAnswer.ts";
import { writeTime } from "#page/authoring/comments/utils/writeTime.ts";
import type { ExchangeEntry } from "#exchange";

/**
 * One thing said of a comment as its author reads it, their own opened by "You".
 */
export function writeEntry(entry: ExchangeEntry): string {
  return entry.speaker === "agent"
    ? writeAnswer(entry)
    : `You, ${writeTime(entry.at)}: ${entry.text ?? "changed the comment"}`;
}
