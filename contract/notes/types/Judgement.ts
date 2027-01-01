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
   * When the comment had last changed as the agent answered it.
   */
  on: string;
  /**
   * When it was given, which renewed its comment: changed since, the comment
   * asks something new.
   */
  changed: string;
}
