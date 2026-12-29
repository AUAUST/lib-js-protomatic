/**
 * What git leaves out of a project, asked once for each folder.
 */
export interface IgnoreReader {
  /**
   * The files among these git ignores, none outside a repository. One it
   * tracks is never ignored.
   */
  ignoredAmong(files: readonly string[]): Promise<ReadonlySet<string>>;
}
