import type { Choices } from "#exchange";
import type { Sent } from "#records/comments/types/Sent.ts";

export interface Reported extends Sent {
  /**
   * When each comment had last changed, by its id.
   */
  comments: Readonly<Record<string, string>>;
  /**
   * Those told kept or dropped, missing from what an earlier version saved.
   */
  choices?: Choices;
}
