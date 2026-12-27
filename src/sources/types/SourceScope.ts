import type { ScaleSteps } from "#scales";

/**
 * Where the files of the pages a server serves are.
 */
export interface SourceScope {
  /**
   * The address answering for it, `null` when it listens on none.
   */
  server: string | null;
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
  /**
   * The scales its project declares.
   */
  scales: readonly ScaleSteps[];
}
