import type { Answer, Answers } from "#exchange/types";

/**
 * The answer standing for a comment, `null` when it has none or its author
 * changed it since, which opens it.
 */
export function answerTo(
  { id, changed = "" }: { id: string; changed?: string },
  answers: Answers,
): Answer | null {
  const answer = answers[id];

  return answer?.changed === changed ? answer : null;
}
