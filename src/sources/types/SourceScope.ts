/**
 * Where the files of the pages a server serves are.
 */
export interface SourceScope {
  root: string;
  /**
   * The path every address starts with.
   */
  base: string;
  folders: readonly string[];
  /**
   * The files its pages have loaded.
   */
  loaded: readonly string[];
}
