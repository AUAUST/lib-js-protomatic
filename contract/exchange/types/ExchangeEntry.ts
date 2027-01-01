import type { GivenAnswer } from "#exchange/types/GivenAnswer.ts";

/**
 * One thing said of a comment after it was written: an answer, or its author
 * changing it since the one before.
 */
export type ExchangeEntry =
  | ({ speaker: "agent" } & Pick<GivenAnswer, "state" | "note" | "at">)
  | { speaker: "author"; at: string };
