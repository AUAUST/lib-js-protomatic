import type { StyledElement } from "#sources/types/StyledElement.ts";

/**
 * What tells where an element is written, read when it is picked.
 */
export interface ElementSource extends StyledElement {
  id: string;
  classes: readonly string[];
  /**
   * Its first texts, each as one piece of the page.
   */
  texts: readonly string[];
  /**
   * The element laying it out.
   */
  parent: StyledElement | null;
  /**
   * The style sheets of another origin, whose rules the page may not read.
   */
  unread: readonly string[];
}
