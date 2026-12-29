import type { Answer } from "#exchange/types/Answer.ts";

/**
 * The answer given to each comment, by its id.
 */
export type Answers = Readonly<Record<string, Answer>>;
