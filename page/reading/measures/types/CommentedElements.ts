import type { ElementRecord } from "#page/reading/elements";

export interface CommentedElements {
  elementOf(id: string): Element | null;
  /**
   * How a comment of this page describes its element.
   */
  recordOf(id: string): ElementRecord | null;
}
