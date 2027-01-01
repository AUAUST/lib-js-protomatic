import { answerTo } from "#exchange/utils/answerTo.ts";
import { readJudgement } from "#exchange/utils/readJudgement.ts";
import type { Answers, Judged, Judging } from "#exchange/types";

/**
 * What a comment an agent handled waits for, `null` when there is nothing to
 * judge: not handled, or its judgement already taken up.
 */
export function readJudging(comment: Judged, answers: Answers): Judging | null {
  const answer = answers[comment.id];

  if (
    answer?.state !== "done" ||
    answer.edit === undefined ||
    (comment.verdict ?? null) !== null
  ) {
    return null;
  }

  const choice = readJudgement(comment);

  if (choice !== null) {
    return comment.judgement?.on === answer.changed ? choice : null;
  }

  return answerTo(comment, answers) ? "due" : null;
}
