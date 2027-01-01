import type { Answers, Choices, Judged } from "#exchange/types";

/**
 * The choice an agent was told and its author took back since, `null` when there
 * is none: one taken back before any report told it is as if never given.
 */
export function readTakenBack(
  { id, judgement }: Judged,
  answers: Answers,
  told: Choices,
): "keep" | "drop" | null {
  const isTakenBack = (
    judgement?.choice === null &&
    judgement.changed > (answers[id]?.changed ?? "")
  );

  return isTakenBack ? (told[id] ?? null) : null;
}
