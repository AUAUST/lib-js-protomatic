import type { StyleGap } from "#notes/types/StyleGap.ts";

export interface OtherLook {
  /**
   * The first element having it: its tag, id and classes, as a selector.
   */
  label: string;
  count: number;
  gaps: readonly StyleGap[];
}
