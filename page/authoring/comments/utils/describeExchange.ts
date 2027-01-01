import { filter, includes, map } from "@auaust/toolkit/array";

import { readExchange, readUnanswered, type Answers } from "#exchange";
import { writeEntry } from "#page/authoring/comments/utils/writeEntry.ts";
import type { Note } from "#page/authoring/client";

/**
 * Tells the author what was said of a comment since its first answer, in order,
 * but the reply no answer fixed yet and the change they are writing.
 */
export function describeExchange(
  comment: Note,
  answers: Answers,
): readonly string[] {
  const exchange = readExchange(comment, answers);

  const unanswered = readUnanswered(exchange);

  const told = filter(exchange, (entry) => {
    return (
      !includes(unanswered, entry) ||
      (entry.speaker === "author" &&
        entry.reply === null &&
        (entry.choice !== undefined || !comment.draft))
    );
  });

  return map(told, writeEntry);
}
