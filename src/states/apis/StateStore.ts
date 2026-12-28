import type { PageState } from "#states/types";

/**
 * The state of the page at each comment, by the id of the comment.
 */
export interface StateStore {
  /**
   * Replaces the one kept.
   */
  save(id: string, state: PageState): Promise<void>;
  /**
   * `null` when none is kept.
   */
  read(id: string): Promise<PageState | null>;
  /**
   * Does nothing when none is kept.
   */
  remove(id: string): Promise<void>;
}
