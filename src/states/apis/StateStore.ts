import type { KeptPage } from "#states/types";

/**
 * The page as each comment was started, by the id of the comment.
 */
export interface StateStore {
  /**
   * Replaces the one kept.
   */
  save(id: string, page: KeptPage): Promise<void>;
  /**
   * `null` when none is kept.
   */
  read(id: string): Promise<KeptPage | null>;
  /**
   * Does nothing when none is kept.
   */
  remove(id: string): Promise<void>;
}
