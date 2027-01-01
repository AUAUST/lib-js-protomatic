import { flatMap } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import { answerTo, type Answers } from "#exchange";
import { isReported } from "#records/comments/utils/isReported.ts";
import { replaceAnswer } from "#records/comments/utils/replaceAnswer.ts";
import { settleComment } from "#records/comments/utils/settleComment.ts";
import type { SavedNote } from "#notes";
import type { Reported } from "#records/comments/types";

/**
 * The answers standing once comments are sent: those given before, and
 * those of the comments neither answered nor reported that need no agent
 * to read them first.
 */
export function settleSent(
  comments: readonly SavedNote[],
  answers: Answers,
  reported: Reported | null,
  at: string,
): Answers {
  const settled = flatMap(comments, (comment) => {
    const given = isReported(comment, reported) || answerTo(comment, answers)
      ? null
      : settleComment(comment);

    return given
      ? [
          [
            comment.id,
            replaceAnswer(answers[comment.id], {
              state: given.state,
              note: given.note,
              at,
              changed: comment.changed ?? "",
            }),
          ] as const,
        ]
      : [];
  });

  return { ...answers, ...fromEntries(settled) };
}
