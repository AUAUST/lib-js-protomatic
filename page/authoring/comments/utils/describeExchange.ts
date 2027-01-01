import { last, map } from "@auaust/toolkit/array";

import { readExchange, type Answers } from "#exchange";
import { writeAnswer } from "#page/authoring/comments/utils/writeAnswer.ts";
import { writeTime } from "#page/authoring/comments/utils/writeTime.ts";
import type { Note } from "#page/authoring/client";

/**
 * Tells the author what was said of a comment since its first answer, in order,
 * but the change they are writing.
 */
export function describeExchange(
  comment: Note,
  answers: Answers,
): readonly string[] {
  const exchange = readExchange(comment, answers);

  const isChanging = comment.draft && last(exchange)?.speaker === "author";

  return map(isChanging ? exchange.slice(0, -1) : exchange, (entry) => {
    return entry.speaker === "agent"
      ? writeAnswer(entry)
      : `You, ${writeTime(entry.at)}: changed the comment`;
  });
}
