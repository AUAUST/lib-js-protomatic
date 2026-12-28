import type { Reaction } from "#reports/types/Reaction.ts";
import type { ElementSource } from "#sources";

/**
 * A comment as a report reads it, whatever version of the layer saved it.
 */
export interface CommentEntry {
  id: string;
  confident: string;
  unsure: string;
  remember: string;
  reactions: readonly Reaction[];
  isDraft: boolean;
  /**
   * The page and what it showed, in one line each.
   */
  address: string;
  moment: string;
  facts: readonly string[];
  /**
   * Whether it is on its whole page, with no element to tell of.
   */
  isWholePage: boolean;
  name: string;
  tag: string;
  /**
   * Its shortest selector.
   */
  path: string;
  customElement: string | null;
  text: string;
  source: ElementSource | null;
}
