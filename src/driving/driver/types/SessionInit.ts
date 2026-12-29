export interface SessionInit {
  /**
   * The path of the script each page runs before its own.
   */
  script: string;
  /**
   * The paths of the project's own modules, called with each page.
   */
  pages: readonly string[];
}
