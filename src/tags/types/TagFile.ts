import type { Tag } from "#notes";

export interface TagFile {
  /**
   * The tags of each comment sent, by its id.
   */
  comments: Readonly<Record<string, readonly Tag[]>>;
}
