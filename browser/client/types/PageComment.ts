import type { ElementRecord } from "../../elements/index.ts";

/**
 * What the author writes, by how sure they are of it, praise included.
 */
export interface CommentTexts {
  confident: string;
  unsure: string;
  /**
   * Not to forget, whatever is decided now.
   */
  remember: string;
}

export interface PageComment extends CommentTexts {
  id: string;
  visit: string;
  /**
   * The path of the page it was left on.
   */
  page: string;
  element: ElementRecord;
  /**
   * Its author has not closed it yet, so it may stop short.
   */
  draft: boolean;
  /**
   * When it was first written, and last changed.
   */
  written: string;
  changed: string;
}
