import type { Sent } from "#records/comments/types/Sent.ts";

export interface Reported extends Sent {
  /**
   * When each comment had last changed, by its id.
   */
  comments: Readonly<Record<string, string>>;
}
