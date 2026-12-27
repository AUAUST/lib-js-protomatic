/**
 * What a session runs in its pages, by path: scripts in each page as it loads,
 * modules in the session, called with each page it opens.
 */
export interface InitFiles {
  scripts: readonly string[];
  pages: readonly string[];
}
