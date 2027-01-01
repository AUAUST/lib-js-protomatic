import type { Note } from "#page/authoring/client";

/**
 * The version of its note the panel open shows.
 */
export interface ShownVersion<Kept extends Note> {
  /**
   * The panel shows this one, as answered now.
   */
  show(note: Kept): void;
  /**
   * Shows what the book learnt since, an answer included, unless what the
   * panel holds is newer, so that what is written next never starts from
   * an older version.
   */
  catchUp(): void;
}
