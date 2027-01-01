import type { Judged } from "#exchange/types/Judged.ts";

/**
 * What the last report told kept or dropped, by the id of the comment.
 */
export type Choices = Readonly<
  Record<string, NonNullable<NonNullable<Judged["judgement"]>["choice"]>>
>;
