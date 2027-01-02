import type { Sought } from "#driving/steps";

/**
 * An element as its comment saved it.
 */
export interface CommentedElement extends Sought {
  name: string;
  /**
   * `null` when the comment holds none.
   */
  text: string | null;
  /**
   * From the start of the page, in pixels, `null` when the comment holds none.
   */
  box: { x: number; y: number; width: number; height: number } | null;
  /**
   * How wide the window was, `null` when the comment does not tell.
   */
  window: number | null;
  /**
   * The properties its rules declared.
   */
  properties: readonly string[];
}
