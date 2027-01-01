import { flatMap } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import { readJudgement, type Answers, type Choices } from "#exchange";
import type { SavedNote } from "#notes";

/**
 * What each comment kept or dropped is, by its id.
 */
export function choicesOf(
  comments: readonly SavedNote[],
  answers: Answers,
): Choices {
  return fromEntries(
    flatMap(comments, (comment) => {
      const choice = readJudgement(comment, answers);

      return choice === null ? [] : [[comment.id, choice] as const];
    }),
  );
}
