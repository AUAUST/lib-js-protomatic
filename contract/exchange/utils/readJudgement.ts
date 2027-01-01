import { readClosing } from "#exchange/utils/readClosing.ts";
import type { Answers, Judged } from "#exchange/types";

/**
 * Whether a comment is kept or dropped, whatever its author wrote in it since,
 * `null` when it is neither: taken back, or written in once its choice closed it.
 */
export function readJudgement(
  { id, changed = "", judgement }: Judged,
  answers: Answers,
): "keep" | "drop" | null {
  const answer = answers[id];

  const closing = readClosing(judgement, answer);

  const isReopened = (
    closing !== null &&
    (closing.changed !== changed || answer?.changed !== changed)
  );

  return isReopened ? null : (judgement?.choice ?? null);
}
