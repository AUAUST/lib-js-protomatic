import type { ElementNames } from "#sources/types/ElementNames.ts";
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
   * Its data attributes, missing where an earlier version saved it, as are
   * `around` and `loaded`.
   */
  attributes?: Readonly<Record<string, string>>;
  /**
   * The named elements holding it, the nearest first.
   */
  around?: readonly ElementNames[];
  /**
   * The paths of the files its page had loaded from its own server, in order.
   */
  loaded?: readonly string[];
  /**
   * The element laying it out.
   */
  parent: StyledElement | null;
  /**
   * The style sheets of another origin, whose rules the page may not read.
   */
  unread: readonly string[];
}
