import type { VariantVerdict } from "#notes/types/VariantVerdict.ts";

/**
 * What the author settles of what an agent did for a comment.
 */
export interface Judgement {
  /**
   * `null` once taken back.
   */
  choice: VariantVerdict["choice"] | null;
  /**
   * When the words of the comment had last changed as it was given.
   */
  on: string;
  /**
   * When it was given, which renewed its comment. What is written since
   * goes with it.
   */
  changed: string;
}
