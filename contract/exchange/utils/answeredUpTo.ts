import { some } from "@auaust/toolkit/array";

import { readExchange } from "#exchange/utils/readExchange.ts";
import type { Answers } from "#exchange/types";

/**
 * The version of a comment last answered, `null` when nothing was said of it.
 */
export function answeredUpTo(
  comment: Parameters<typeof readExchange>[0],
  answers: Answers,
): string | null {
  const isAnswered = some(readExchange(comment, answers), ({ speaker }) => {
    return speaker === "agent";
  });

  return isAnswered ? (answers[comment.id]?.changed ?? null) : null;
}
