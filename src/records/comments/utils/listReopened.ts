import { filter, includes, map } from "@auaust/toolkit/array";

import { answerTo, type Answers } from "#exchange";
import type { SavedNote } from "#notes";

/**
 * Those answered that their author changed since the version answered.
 */
export function listReopened(
  ids: readonly string[],
  comments: readonly SavedNote[],
  answers: Answers,
): readonly string[] {
  return map(
    filter(comments, (comment) => {
      return includes(ids, comment.id) && answerTo(comment, answers) === null;
    }),
    ({ id }) => id,
  );
}
