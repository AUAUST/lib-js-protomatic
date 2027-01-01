import { answerTo } from "#exchange/utils/answerTo.ts";
import { readClosing } from "#exchange/utils/readClosing.ts";
import { readJudgement } from "#exchange/utils/readJudgement.ts";
import type { Answers, Judged, Judging } from "#exchange/types";

/**
 * What a comment an agent handled waits for, `null` when there is nothing to
 * judge: not handled, or already closed by a choice.
 */
export function readJudging(comment: Judged, answers: Answers): Judging | null {
  const answer = answers[comment.id];

  if (
    answer?.state !== "done" ||
    answer.edit === undefined ||
    (comment.verdict ?? null) !== null ||
    readClosing(comment.judgement, answer)?.changed === answer.changed
  ) {
    return null;
  }

  return (
    readJudgement(comment, answers) ??
    (answerTo(comment, answers) ? "due" : "adjusted")
  );
}
