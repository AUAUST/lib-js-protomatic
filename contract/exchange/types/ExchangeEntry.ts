import type { GivenAnswer } from "#exchange/types/GivenAnswer.ts";

/**
 * One thing said of a comment after it was written: an answer, or what its author
 * did since the one before.
 */
export type ExchangeEntry =
  | ({ speaker: "agent" } & Pick<GivenAnswer, "state" | "note" | "at">)
  | {
      speaker: "author";
      at: string;
      /**
       * Their reply, `null` when they changed the comment itself.
       */
      text: string | null;
    };
