import type { GivenAnswer } from "#exchange/types/GivenAnswer.ts";

/**
 * One thing said of a comment after it was written: an answer, or what its author
 * did since the one before.
 */
export type ExchangeEntry =
  | ({ speaker: "agent" } & Pick<GivenAnswer, "state" | "note" | "at" | "edit">)
  | {
      speaker: "author";
      at: string;
      /**
       * What they replied and meant by it, `null` when they changed the
       * comment itself.
       */
      reply: { tag: readonly string[]; text: string } | null;
      /**
       * What they settled of it once handled, `null` when they took it back,
       * missing when they settled nothing.
       */
      choice?: "keep" | "drop" | null;
    };
