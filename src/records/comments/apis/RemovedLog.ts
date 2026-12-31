import type { Removal, SavedNote } from "#notes";

/**
 * When each comment deleted was, for an older copy left in a page or a browser
 * never to bring it back.
 */
export interface RemovedLog {
  /**
   * Whether a version of a comment came before the one that stands, among
   * `comments` or deleted.
   */
  isOutdated(
    id: string,
    version: SavedNote | Removal,
    comments: readonly SavedNote[],
  ): Promise<boolean>;
  /**
   * Replaces the date of one deleted before.
   */
  add(id: string, { changed }: Removal): Promise<void>;
}
