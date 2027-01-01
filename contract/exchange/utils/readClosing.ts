import { find } from "@auaust/toolkit/array";

import type { Answer, GivenAnswer, Judged } from "#exchange/types";

/**
 * The first `done` given after an author kept or dropped a comment, which closes
 * it, `null` while there is none.
 */
export function readClosing(
  judgement: Judged["judgement"],
  answer: Answer | undefined,
): GivenAnswer | null {
  if (!answer || (judgement?.choice ?? null) === null) {
    return null;
  }

  return (
    find([...(answer.earlier ?? []), answer], ({ state, changed }) => {
      return state === "done" && changed >= (judgement?.changed ?? "");
    }) ?? null
  );
}
