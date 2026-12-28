import type { Scale } from "#scales";

/**
 * How a project receives the comments left on its pages.
 */
export interface ProtomaticOptions {
  /**
   * Folder the comments are saved in, relative to Vite's root.
   */
  folder: string;

  /**
   * The values the project allows, for a report to name the neighbours
   * of one in use.
   */
  scales?: readonly Scale[];

  /**
   * The keys of `sessionStorage` and `localStorage` that never leave the page,
   * such as those signing someone in, each exact or a beginning ending in `*`.
   */
  privateStorage?: readonly string[];
}
