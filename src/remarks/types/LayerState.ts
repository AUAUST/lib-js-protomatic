import type { Build } from "#remarks/types/Build.ts";

/**
 * The comment layer just before a remark on it was opened.
 */
export interface LayerState {
  build: Build;
  isPicking: boolean;
  /**
   * The name of the element selected while picking, `null` when none was.
   */
  selected: string | null;
  /**
   * What the comment open in the panel was on, `null` when none was.
   */
  commented: string | null;
  isListOpen: boolean;
  isServerUnreachable: boolean;
}
