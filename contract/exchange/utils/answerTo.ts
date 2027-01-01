import type { Answer, Answers, Judged } from "#exchange/types";

/**
 * The answer standing for a comment, `null` when it has none or its author
 * changed it since, which opens it. A choice taken back changes nothing.
 */
export function answerTo(
  { id, changed = "", judgement }: Judged,
  answers: Answers,
): Answer | null {
  const answer = answers[id];

  const isTakenBack = (
    judgement?.choice === null &&
    judgement.changed === changed &&
    judgement.on === answer?.changed
  );

  return answer?.changed === changed || isTakenBack ? (answer ?? null) : null;
}
