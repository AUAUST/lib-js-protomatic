/**
 * The version of its note the panel open shows.
 */
export interface ShownVersion {
  /**
   * The panel shows the one last changed at `changed`.
   */
  show(changed: string): void;
  /**
   * Shows what the book learnt since, unless what the panel holds is newer, so
   * that what is written next never starts from an older version.
   */
  catchUp(): void;
}
