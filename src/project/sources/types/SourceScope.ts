import type { Privacy } from "#privacy";
import type { ScaleSteps } from "#project/scales";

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
   * The folder keeping the state of the page at each comment, missing where a
   * version keeping none saved it.
   */
  states?: string;
  /**
   * The files run to draw its pages, in a browser or on the server.
   */
  loaded: readonly string[];
  /**
   * The scales its project declares.
   */
  scales: readonly ScaleSteps[];
  /**
   * What its project keeps private, missing where an earlier version saved it.
   */
  privacy?: Privacy;
}
