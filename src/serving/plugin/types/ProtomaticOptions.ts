import type { Scale } from "#project/scales";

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
   * each exact or a beginning ending in `*`.
   */
  privateStorage?: readonly string[];

  /**
   * Selectors of the elements whose text and attribute values are never read,
   * `title` being the page's.
   */
  privateElements?: readonly string[];

  /**
   * The parameters of addresses never kept, each exact or a beginning
   * ending in `*`.
   */
  privateParameters?: readonly string[];
}
